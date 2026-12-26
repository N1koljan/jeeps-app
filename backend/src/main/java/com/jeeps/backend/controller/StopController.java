package com.jeeps.backend.controller;

import com.jeeps.backend.dto.PlaceSuggestion;
import com.jeeps.backend.service.PlaceSearch;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/stops")
@CrossOrigin(origins = "http://localhost:5173")
public class StopController {

    private final PlaceSearch placeSearch;

    public StopController(PlaceSearch placeSearch) {
        this.placeSearch = placeSearch;
    }

    /** Place suggestions while typing. */
    @GetMapping
    public List<PlaceSuggestion> suggestPlaces(@RequestParam String query) {
        return placeSearch.suggest(RouteController.checkLength(query));
    }
}
