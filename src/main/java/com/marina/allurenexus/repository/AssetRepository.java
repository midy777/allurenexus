package com.marina.allurenexus.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.marina.allurenexus.model.Asset;

// JpaRepository butuh dua info: Nama Class (Asset) dan Tipe Data ID-nya (String)
@Repository 
public interface AssetRepository extends JpaRepository<Asset, String> {
    // Kosong saja sudah cukup, Spring Boot otomatis bikinkan fungsi Save, Find, Delete.
}