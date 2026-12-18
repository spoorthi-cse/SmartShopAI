
package com.smartshop.backend.config;

import com.smartshop.backend.model.Product;
import com.smartshop.backend.repository.ProductRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {

    @Autowired
    private ProductRepository productRepository;

    @Override
    public void run(String... args) {

        // Insert sample products only when the table is empty
        if (productRepository.count() > 0) {
            System.out.println("Products already exist. Skipping data seeding.");
            return;
        }

        System.out.println("Inserting initial sample products...");

        productRepository.saveAll(List.of(

            new Product("iPhone 13", "Apple phone", new BigDecimal("70000.00"),
                    "https://res.cloudinary.com/dcrxmhze5/image/upload/v1775298519/Apple-iPhone13-family-lineup-220308_big.jpg.small_uu5y5q.jpg"),

            new Product("Samsung S21", "Samsung phone", new BigDecimal("60000.00"),
                    "https://res.cloudinary.com/dcrxmhze5/image/upload/v1775298549/Restored-Samsung-Galaxy-S21-5G-256GB-G991U-Fully-Unlocked-Smartphone-Refurbished_dcf28e36-4c71-49d1-931b-4649b866db89.22d7e2d5e09fe373b2541876b509ebfb_qjbolb.jpg"),

            new Product("OnePlus 11", "OnePlus phone", new BigDecimal("55000.00"),
                    "https://res.cloudinary.com/dcrxmhze5/image/upload/v1775298570/green-img_hqhhhc.png"),

            new Product("Laptop", "Dell laptop", new BigDecimal("80000.00"),
                    "https://res.cloudinary.com/dcrxmhze5/image/upload/v1775298622/dell-inspiron-14-plus-7440-lid_rtf2z0.jpg"),

            new Product("Laptop", "hp laptop", new BigDecimal("89000.00"),
                    "https://res.cloudinary.com/dcrxmhze5/image/upload/v1775298638/HP-Pavilion-13-3-FHD-Intel-Core-i3-8GB-RAM-128GB-SSD-Silver_906cf222-d138-430a-8146-d129b0cca3a2_2.f838f300a6e31f50074faf4091a1da7b_ma0xa1.jpg"),

            new Product("headphone", "sony", new BigDecimal("69000.00"),
                    "https://res.cloudinary.com/dcrxmhze5/image/upload/v1775298655/610DB8Cwm7L._AC_UF894_1000_QL80__xgcamj.jpg"),

            new Product("smartwatch", "sony", new BigDecimal("8000.00"),
                    "https://res.cloudinary.com/dcrxmhze5/image/upload/v1775298679/71pbEc1KO3L_uaiwco.jpg"),

            new Product("speaker", "speaker", new BigDecimal("10000.00"),
                    "https://res.cloudinary.com/dcrxmhze5/image/upload/v1775298701/35059173.jpg.aspx_dx48ea.jpg"),

            new Product("men's T-shirt", "men's t-shirt", new BigDecimal("7000.00"),
                    "https://res.cloudinary.com/dcrxmhze5/image/upload/v1775298957/mhl-tshirts-mackweldon-0260-688a641b198e3.jpg_olw9yo.jpg"),

            new Product("womens dress", "womens dress", new BigDecimal("7500.00"),
                    "https://res.cloudinary.com/dcrxmhze5/image/upload/v1775298977/Aloohaidyvio-Formal-Dresses-Women-Formal-Dresses-Women-Gowns-Evening-Party-Cocktail-Dress-Split-Elegant-V-Neck-Wrap-Ruffle-Wedding-Guest-Dresses_3c24828a-8591-4047-8d28-43d2155ee361.57f8521d42eef068afa8392e69a04d4f_mqs8nc.jpg"),

            new Product("jeans", "jeans", new BigDecimal("6000.00"),
                    "https://res.cloudinary.com/dcrxmhze5/image/upload/v1775298991/Olivia-Blue-Denim-Womens-1_dee5edee-7072-4c8f-8dad-a223961a7b5e_ryp5bg.jpg"),

            new Product("jacket", "jacket", new BigDecimal("900.00"),
                    "https://res.cloudinary.com/dcrxmhze5/image/upload/v1775299005/Summer_Puffer_Jacket_Malo-Jackets-7292h-914R-4210_golden_brown_329e1ce6-23c1-43a8-b763-de1a3c8c52d2_800x_ri3i5a.jpg"),

            new Product("sneakers", "sneakers", new BigDecimal("1000.00"),
                    "https://res.cloudinary.com/dcrxmhze5/image/upload/v1775299021/WF-4001-WHT_Pair_Front_stxxdo.jpg"),

            new Product("formal shoes", "formal shoes", new BigDecimal("2000.00"),
                    "https://res.cloudinary.com/dcrxmhze5/image/upload/v1775299053/Starlet-MRN_xi6ugd.jpg"),

            new Product("pizza", "pizza", new BigDecimal("200.00"),
                    "https://res.cloudinary.com/dcrxmhze5/image/upload/v1775299101/aa473b_faf2501a53014b3097ee817dd8e4f45f_mv2_zrrzwy.webp"),

            // FOOD

            new Product("Burger", "Tasty burger", new BigDecimal("150.00"),
                    "https://res.cloudinary.com/dcrxmhze5/image/upload/v1775299121/crispy-comte-cheesburgers-FT-RECIPE0921-6166c6552b7148e8a8561f7765ddf20b_dmfshw.jpg"),

            new Product("Pasta", "Italian pasta", new BigDecimal("250.00"),
                    "https://res.cloudinary.com/dcrxmhze5/image/upload/v1775299138/red-sauce-pasta-1_yaxxdg.jpg"),

            new Product("Sandwich", "Veg sandwich", new BigDecimal("120.00"),
                    "https://res.cloudinary.com/dcrxmhze5/image/upload/v1775299156/hq720_ygjjzw.jpg"),

            new Product("Coffee", "Hot coffee", new BigDecimal("100.00"),
                    "https://res.cloudinary.com/dcrxmhze5/image/upload/v1775299177/39-FikaCollection2_cgtxxw.jpg"),

            new Product("Chocolate", "Sweet chocolate", new BigDecimal("80.00"),
                    "https://res.cloudinary.com/dcrxmhze5/image/upload/v1775299202/81SYgPxV3BL._AC_UF894_1000_QL80__gz09bp.jpg"),

            // BOOKS

            new Product("Java Programming Book", "Learn Java", new BigDecimal("500.00"),
                    "https://res.cloudinary.com/dcrxmhze5/image/upload/v1775299225/9789389845143_kejeuf.jpg"),

            new Product("Data Structures Book", "DSA concepts", new BigDecimal("600.00"),
                    "https://res.cloudinary.com/dcrxmhze5/image/upload/v1775299245/71kBRLo8ZtL._AC_UF1000_1000_QL80__bgcbte.jpg"),

            new Product("Web Development Book", "HTML CSS JS", new BigDecimal("550.00"),
                    "https://res.cloudinary.com/dcrxmhze5/image/upload/v1775299264/71oTUAxrrCL._UF1000_1000_QL80__eyfrv9.jpg"),

            new Product("AI/ML Book", "Artificial Intelligence basics", new BigDecimal("700.00"),
                    "https://res.cloudinary.com/dcrxmhze5/image/upload/v1775299342/s_hero2x_bww0d4.jpg"),

            // SPORTS

            new Product("Football", "Professional football", new BigDecimal("900.00"),
                    "https://res.cloudinary.com/dcrxmhze5/image/upload/v1775299361/Football_Pallo_valmiina-cropped_qa6knw.jpg"),

            new Product("Cricket Bat", "Wooden bat", new BigDecimal("1500.00"),
                    "https://res.cloudinary.com/dcrxmhze5/image/upload/v1775299376/dsc-rs-040-supreme-english-willow-cricket-bat-2_axvdql.jpg"),

            new Product("Badminton Racket", "Lightweight racket", new BigDecimal("800.00"),
                    "https://res.cloudinary.com/dcrxmhze5/image/upload/v1775299399/EastPoint-Sports-Two-Player-Badminton-Racket-Set_dcf96816-7d37-4d92-98da-0c8f30407df2.84462a3cc340b14b6759352ab02df594_swylun.jpg"),

            new Product("Gym Dumbbells", "Fitness weights", new BigDecimal("1200.00"),
                    "https://res.cloudinary.com/dcrxmhze5/image/upload/v1775299416/IMG_4939_i6ikh2.jpg"),

            new Product("Yoga Mat", "Comfortable mat", new BigDecimal("500.00"),
                    "https://res.cloudinary.com/dcrxmhze5/image/upload/v1775299428/6202405008658_2_gytvej.jpg"),

            // BEAUTY

            new Product("Lipstick", "Matte lipstick", new BigDecimal("300.00"),
                    "https://res.cloudinary.com/dcrxmhze5/image/upload/v1775299441/8906121645491_1_c8d144f0-e818-4c32-80bf-75f13f1ba956_utw17r.jpg"),

            new Product("Face Cream", "Skin care cream", new BigDecimal("400.00"),
                    "https://res.cloudinary.com/dcrxmhze5/image/upload/v1775299455/Pond-s-Rejuveness-Anti-Wrinkle-Cream-Anti-Aging-Face-Moisturizer-for-all-Skin-14-1-oz_8a1924e0-ec0d-4ba8-89c4-7ec321aa608e.05398020e1526fae77b57e25497d3b9d_wejxa5.jpg"),

            new Product("Perfume", "Long lasting fragrance", new BigDecimal("1200.00"),
                    "https://res.cloudinary.com/dcrxmhze5/image/upload/v1775299476/1907_lkilo8.jpg"),

            new Product("Shampoo", "Hair care shampoo", new BigDecimal("350.00"),
                    "https://res.cloudinary.com/dcrxmhze5/image/upload/v1775299488/Keratin_oil_Packing_update_shampoo-front_yqn1lz.webp"),

            // HOME

            new Product("Sofa", "Comfortable sofa", new BigDecimal("15000.00"),
                    "https://res.cloudinary.com/dcrxmhze5/image/upload/v1775299503/sf5026-3_k7ddfc.jpg"),

            new Product("Table", "Wooden table", new BigDecimal("5000.00"),
                    "https://res.cloudinary.com/dcrxmhze5/image/upload/v1775299520/brown-byblight-kitchen-dining-tables-bb-f1889yf-64_1000_giuuve.jpg"),

            new Product("Chair", "Office chair", new BigDecimal("2000.00"),
                    "https://res.cloudinary.com/dcrxmhze5/image/upload/v1775301842/VARIANT-1-Aloha-Active-Blue_kvighz.jpg"),

            new Product("Wall Clock", "Modern clock", new BigDecimal("800.00"),
                    "https://res.cloudinary.com/dcrxmhze5/image/upload/v1775299566/Seiko-QXH030BLH-Wall-Clock-HR_tojglp.jpg"),

            new Product("Bed Lamp", "Night lamp", new BigDecimal("1200.00"),
                    "https://res.cloudinary.com/dcrxmhze5/image/upload/v1775299599/81udF-4Zo8L._AC_UF894_1000_QL80__hmsu0l.jpg")

        ));

        System.out.println("Sample products inserted successfully!");
    }
}
