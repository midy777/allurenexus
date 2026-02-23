package com.marina.allurenexus.model;

import jakarta.persistence.Entity; // Menandai kelas ini sebagai tabel database
import jakarta.persistence.Id;     // Menandai Primary Key (kunci utama)
import jakarta.persistence.Table;  // Memberi nama tabel di database
import lombok.Data;                // Menggenerate Getter & Setter otomatis (via Lombok)

@Entity 
@Table(name = "assets") // Di MySQL, tabelnya akan bernama 'assets'
@Data 
public class Asset {

    @Id // Ini adalah kolom ID yang unik, tidak boleh sama
    private String idAset; // Contoh: AN-LAP-001

    private String namaBarang; // Contoh: Laptop Macbook Pro
    private String merk;       // Contoh: Apple
    private String kategori;   // Contoh: Laptop, Monitor, atau Server
    private String statusKondisi; // Contoh: Baru, Baik, atau Rusak
}