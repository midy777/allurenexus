package com.marina.allurenexus.controller;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.marina.allurenexus.model.Asset;
import com.marina.allurenexus.repository.AssetRepository;

@RestController 
@RequestMapping("/api/assets") 
@CrossOrigin("*") 
public class AssetController {

    @Autowired 
    private AssetRepository assetRepository;

    // FUNGSI READ: Ambil semua data
    @GetMapping 
    public List<Asset> getAllAssets() {
        return assetRepository.findAll();
    }

    // FUNGSI CREATE: Tambah data baru
    @PostMapping 
    public Asset addAsset(@RequestBody Asset asset) {
        return assetRepository.save(asset); 
    }

    // FUNGSI UPDATE: Mengubah data yang sudah ada (Tombol Edit)
    // {id} adalah ID barang yang mau diedit (dikirim dari React)
    @PutMapping("/{id}")
    public ResponseEntity<Asset> updateAsset(@PathVariable String id, @RequestBody Asset assetDetails) {
        // 1. Cari dulu barangnya di database berdasarkan ID
        Asset asset = assetRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Aset tidak ditemukan dengan id: " + id));
        
        // 2. Timpa data lama dengan data baru dari form
        asset.setNamaBarang(assetDetails.getNamaBarang());
        asset.setMerk(assetDetails.getMerk());
        asset.setKategori(assetDetails.getKategori());
        asset.setStatusKondisi(assetDetails.getStatusKondisi());

        // 3. Simpan perubahan ke MySQL
        Asset updatedAsset = assetRepository.save(asset);
        return ResponseEntity.ok(updatedAsset);
    }

    // FUNGSI DELETE: Menghapus data (Tombol Hapus)
    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Boolean>> deleteAsset(@PathVariable String id) {
        // 1. Cari barangnya
        Asset asset = assetRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Aset tidak ditemukan dengan id: " + id));
        
        // 2. Hapus dari database
        assetRepository.delete(asset);
        
        // 3. Kirim respon balik ke React kalau hapus sukses
        Map<String, Boolean> response = new HashMap<>();
        response.put("deleted", Boolean.TRUE);
        return ResponseEntity.ok(response);
    }
}