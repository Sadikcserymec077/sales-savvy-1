import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { useNavigate } from 'react-router-dom';
import { FaRobot, FaTimes, FaPaperPlane, FaMicrophone } from 'react-icons/fa';
import { productAPI, categoryAPI } from '../services/api';
import { useCart } from '../context/CartContext';
import './AIChatbot.css';

const AIChatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [isListening, setIsListening] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'model', content: "Hi! I'm your Sales Savvy AI Assistant. How can I help you find the perfect product today?" }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [productsContext, setProductsContext] = useState('');
  const [categoriesContext, setCategoriesContext] = useState('');
  const messagesEndRef = useRef(null);

  useEffect(() => {
    const fetchProductsForContext = async () => {
      try {
        const res = await productAPI.getAll({ size: 1000 });
        const products = res.data?.content || res.data || [];
        if (Array.isArray(products) && products.length > 0) {
          const productList = products.map(p => `- [ID: ${p.id}] ${p.name} (₹${p.price}) [Category: ${p.category?.name || 'Uncategorized'}]`).join('\n');
          setProductsContext(`\n\nAvailable Products in our inventory:\n${productList}`);
        }
      } catch (err) {
        console.warn("Could not fetch products for AI context", err);
      }
    };

    const fetchCategoriesForContext = async () => {
      try {
        const res = await categoryAPI.getAll();
        const cats = res.data || [];
        if (Array.isArray(cats) && cats.length > 0) {
          const catList = cats.map(c => `"${c.name}"`).join(', ');
          setCategoriesContext(`\n\nAvailable product categories (use EXACT names when calling filter_products): ${catList}`);
        }
      } catch (err) {
        console.warn("Could not fetch categories for AI context", err);
      }
    };

    fetchProductsForContext();
    fetchCategoriesForContext();
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const startListening = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Your browser does not support speech recognition.");
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onstart = () => setIsListening(true);
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setInput(prev => (prev ? prev + " " : "") + transcript);
    };
    recognition.onerror = (event) => console.error("Speech recognition error", event.error);
    recognition.onend = () => setIsListening(false);
    
    recognition.start();
  };

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage = input.trim();
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setInput('');
    setIsLoading(true);

    try {
      const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error('Gemini API key is missing. Please add VITE_GEMINI_API_KEY to your .env file.');
      }

      const filterProductsTool = {
        functionDeclarations: [
          {
            name: "filter_products",
            description: "Filters the products on the screen based on user criteria. Can filter by maximum price, category name, or general keyword search query.",
            parameters: {
              type: "OBJECT",
              properties: {
                maxPrice: {
                  type: "NUMBER",
                  description: "The maximum price of the product to filter for. Pass 0 to clear the price filter."
                },
                category: {
                  type: "STRING",
                  description: "The product category name to filter for (e.g. 'Watches', 'Electronics', 'Fitness', 'Home & Kitchen')."
                },
                search: {
                  type: "STRING",
                  description: "A search query keyword to filter products by name (e.g. 'watch', 'Apple', 'Samsung')."
                }
              }
            }
          },
          {
            name: "add_to_cart",
            description: "Adds a specific product to the user's shopping cart.",
            parameters: {
              type: "OBJECT",
              properties: {
                productId: {
                  type: "NUMBER",
                  description: "The unique ID of the product to add to cart."
                }
              },
              required: ["productId"]
            }
          }
        ]
      };

      const genAI = new GoogleGenerativeAI(apiKey);
      const model = genAI.getGenerativeModel({ 
        model: 'gemini-1.5-flash',
        tools: [filterProductsTool]
      });

      // Convert messages to Gemini format, ensuring the first message is from 'user'
      const history = messages
        .filter((m, index) => !(index === 0 && m.role === 'model')) // Remove initial greeting
        .filter(m => m.role !== 'system')
        .map(m => ({
          role: m.role === 'model' ? 'model' : 'user',
          parts: [{ text: m.content }]
        }));
      
      const chat = model.startChat({
        history: history,
        generationConfig: {
          maxOutputTokens: 250,
        },
      });

      const systemContext = `You are a helpful, professional AI personal shopper for Sales Savvy, a premium e-commerce platform. You curate lists based on scenarios, compare items acting as a salesman, and give shopping advice. Keep your responses relatively concise. 
IMPORTANT: You must ONLY recommend products that are listed in the 'Available Products' section below. If a user asks for a product that is not in the list, explicitly state that Sales Savvy does not carry it.
CRITICAL RULE FOR CATEGORIES: When calling filter_products with a category, you MUST use the EXACT category name from the 'Available Categories' list below - do NOT invent category names or guess. For example, if the user says "watches", look at the categories list and use "Smartwatches" (the exact name). If the user says "fitness", use "Sports & Fitness". Always match user intent to the closest exact category name from the list.
If the user asks to filter products under a certain price for a specific item, FIRST check the 'Available Products' list to see if that item exists under that price. If it does NOT, call filter_products with maxPrice: 0 to show all products, and tell the user the actual price of the item they requested. Only filter the UI to a specific maxPrice if there are valid products matching their criteria.
If the user asks to show or view a specific category of products or search for a specific brand or keyword, you MUST call the 'filter_products' tool using the exact category name OR a search keyword.
Always invoke 'filter_products' to update the user's screen whenever their query implies looking for a subset of products.
If the user asks to buy or add an item to their cart, CALL the add_to_cart function with the product's ID.
${categoriesContext}${productsContext}\n\nCurrent query: `;
      
      const result = await chat.sendMessage(systemContext + userMessage);
      const response = result.response;
      
      const functionCalls = response.functionCalls();
      if (functionCalls && functionCalls.length > 0) {
        const call = functionCalls[0];
        
        if (call.name === 'add_to_cart') {
          const args = call.args;
          if (args.productId) {
            await addToCart(args.productId, 1);
          }
          const funcResponseResult = await chat.sendMessage([{
            functionResponse: {
              name: 'add_to_cart',
              response: { success: true, message: "Added to cart successfully." }
            }
          }]);
          const finalResponseText = await funcResponseResult.response.text();
          setMessages(prev => [...prev, { role: 'model', content: finalResponseText }]);
        } 
        else if (call.name === 'filter_products') {
          const args = call.args;
          const newParams = new URLSearchParams();
          if (args.maxPrice && args.maxPrice > 0) {
            newParams.set('maxPrice', args.maxPrice);
          }
          if (args.category) {
            newParams.set('category', args.category);
          }
          if (args.search) {
            newParams.set('search', args.search);
          }
          
          const queryString = newParams.toString();
          navigate(`/products${queryString ? '?' + queryString : ''}`);
          
          const funcResponseResult = await chat.sendMessage([{
            functionResponse: {
              name: 'filter_products',
              response: { success: true, message: `Products filtered in UI by category: ${args.category || 'none'}, search: ${args.search || 'none'}, maxPrice: ${args.maxPrice || 'none'}` }
            }
          }]);
          
          const finalResponseText = await funcResponseResult.response.text();
          setMessages(prev => [...prev, { role: 'model', content: finalResponseText }]);
        }
      } else {
        const responseText = await response.text();
        setMessages(prev => [...prev, { role: 'model', content: responseText }]);
      }
    } catch (error) {
      console.error("Chatbot error:", error);
      setMessages(prev => [...prev, { 
        role: 'model', 
        content: `Sorry, I encountered an error: ${error.message}` 
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={`chatbot-container ${isOpen ? 'open' : ''}`}>
      {!isOpen && (
        <button className="chatbot-toggle-btn" onClick={() => setIsOpen(true)}>
          <FaRobot size={24} />
        </button>
      )}

      {isOpen && (
        <div className="chatbot-window">
          <div className="chatbot-header">
            <div className="chatbot-header-info">
              <FaRobot size={20} />
              <span>Sales Savvy AI</span>
            </div>
            <button className="chatbot-close-btn" onClick={() => setIsOpen(false)}>
              <FaTimes />
            </button>
          </div>
          
          <div className="chatbot-messages">
            {messages.map((msg, index) => (
              <div key={index} className={`chatbot-message ${msg.role}`}>
                {msg.content}
              </div>
            ))}
            {isLoading && (
              <div className="chatbot-message model loading">
                <div className="typing-indicator">
                  <span></span><span></span><span></span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="chatbot-input-area">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Ask about our products..."
              disabled={isLoading}
            />
            <button 
              onClick={startListening} 
              className="mic-btn"
              title="Voice Input"
              disabled={isLoading || isListening}
              style={{ backgroundColor: 'transparent', color: isListening ? '#e11d48' : '#6b7280', padding: '0 8px' }}
            >
              <FaMicrophone size={18} />
            </button>
            <button onClick={handleSend} disabled={isLoading || !input.trim()}>
              <FaPaperPlane />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AIChatbot;
