package com.anunextgen.api.controller;

import com.anunextgen.api.entity.Collection;
import com.anunextgen.api.entity.Request;
import com.anunextgen.api.service.CollectionService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/collections")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class CollectionController {
    private final CollectionService collectionService;

    @GetMapping
    public List<Collection> getCollections(@RequestParam Long userId) {
        return collectionService.getCollections(userId);
    }

    @PostMapping
    public Collection createCollection(@RequestBody Collection collection) {
        return collectionService.createCollection(collection);
    }

    @PostMapping("/requests")
    public Request saveRequest(@RequestBody Request request) {
        return collectionService.saveRequest(request);
    }

    @DeleteMapping("/{id}")
    public void deleteCollection(@PathVariable Long id) {
        collectionService.deleteCollection(id);
    }
}
