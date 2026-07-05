package com.anunextgen.api.service;

import com.anunextgen.api.entity.Collection;
import com.anunextgen.api.entity.Request;
import com.anunextgen.api.repository.CollectionRepository;
import com.anunextgen.api.repository.RequestRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
@RequiredArgsConstructor
public class CollectionService {
    private final CollectionRepository collectionRepository;
    private final RequestRepository requestRepository;

    public List<Collection> getCollections(Long userId) {
        return collectionRepository.findByUserId(userId);
    }

    public Collection createCollection(Collection collection) {
        return collectionRepository.save(collection);
    }

    public Request saveRequest(Request request) {
        return requestRepository.save(request);
    }

    public void deleteCollection(Long id) {
        collectionRepository.deleteById(id);
    }
}
