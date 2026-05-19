import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { FaRobot, FaTimes, FaPaperPlane } from 'react-icons/fa';
import { productAPI } from '../services/api';
import './AIChatbot.css';

const AIChatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'model', content: "Hi! I'm your Sales Savvy AI Assistant. How can I help you find the perfect product today?" }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [productsContext, setProductsContext] = useState('');
  const messagesEndRef = useRef(null);

  useEffect(() => {
    const fetchProductsForContext = async () => {
      try {
        const res = await productAPI.getAll({ size: 1000 });
        const products = res.data?.content || res.data || [];
        if (Array.isArray(products) && products.length > 0) {
          const productList = products.map(p => `- ${p.name} ($${p.price})`).join('\n');
          setProductsContext(`\n\nAvailable Products in our inventory:\n${productList}`);
        }
      } catch (err) {
        console.warn("Could not fetch products for AI context", err);
      }
    };
    fetchProductsForContext();
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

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

      const genAI = new GoogleGenerativeAI(apiKey);
      const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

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

      const systemContext = `You are a helpful, professional, and friendly AI shopping assistant for Sales Savvy, a premium e-commerce platform. You help customers find products, compare items, and give shopping advice. Keep your responses relatively concise. 
IMPORTANT: You must ONLY recommend products that are listed in the 'Available Products' section below. If a user asks for a product (like a phone) that is not in the list, explicitly state that Sales Savvy does not carry it.${productsContext}\n\nCurrent query: `;
      
      const result = await chat.sendMessage(systemContext + userMessage);
      const responseText = await result.response.text();

      setMessages(prev => [...prev, { role: 'model', content: responseText }]);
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
