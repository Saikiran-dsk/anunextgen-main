package com.anunextgen.apiclient.controller;

import com.anunextgen.apiclient.entity.Collection;
import com.anunextgen.apiclient.repository.CollectionRepository;
import lombok.RequiredArgsConstructor;
import com.anunextgen.apiclient.config.TenantContext;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Objects;
import java.util.UUID;

@RestController
@RequestMapping("/api/collections")
@RequiredArgsConstructor
public class CollectionController {

    private final CollectionRepository collectionRepository;

    @GetMapping
    public List<Collection> getAll() {
        return collectionRepository.findByTenantIdAndCreatedBy(
            TenantContext.getCurrentTenant(), 
            TenantContext.getCurrentUser()
        ); 
    }

    @PostMapping
    public Collection create(@RequestBody Collection collection) {
        collection.setTenantId(TenantContext.getCurrentTenant());
        collection.setCreatedBy(TenantContext.getCurrentUser());
        return collectionRepository.save(collection);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Collection> update(@PathVariable UUID id, @RequestBody Collection collectionDetails) {
        return collectionRepository.findById(id)
                .filter(collection -> Objects.equals(collection.getTenantId(), TenantContext.getCurrentTenant()) && 
                                     Objects.equals(collection.getCreatedBy(), TenantContext.getCurrentUser()))
                .map(collection -> {
                    collection.setName(collectionDetails.getName());
                    collection.setDescription(collectionDetails.getDescription());
                    collection.setVariables(collectionDetails.getVariables());
                    collection.setPreScript(collectionDetails.getPreScript());
                    collection.setPostScript(collectionDetails.getPostScript());
                    collection.setAuth(collectionDetails.getAuth());
                    return ResponseEntity.ok(collectionRepository.save(collection));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable UUID id) {
        return collectionRepository.findById(id)
                .filter(collection -> Objects.equals(collection.getTenantId(), TenantContext.getCurrentTenant()) && 
                                     Objects.equals(collection.getCreatedBy(), TenantContext.getCurrentUser()))
                .map(collection -> {
                    collectionRepository.delete(collection);
                    return ResponseEntity.ok().<Void>build();
                })
                .orElse(ResponseEntity.notFound().build());
    }
}
