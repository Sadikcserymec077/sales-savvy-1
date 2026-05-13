package com.salessavvy.model;

import jakarta.persistence.*;
import lombok.*;

/**
 * Product entity — represents an item in the store catalog.
 */
@Entity
@Table(name = "products")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(length = 1000)
    private String description;

    @Column(nullable = false)
    private double price;

    private double originalPrice;

    private String image;

    private double rating;

    private int reviewCount;

    private String badge;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "category_id")
    private Category category;
}
