package br.pucminas.diaw.pokedex.controller;

import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

/** Endpoints somente leitura de tipos e treinadores (banco pokedex-test). */
@SpringBootTest
@ActiveProfiles("test")
class ReferenceDataControllerTest {

    @Autowired
    private WebApplicationContext context;

    private MockMvc mvc;

    @BeforeEach
    void setUp() {
        mvc = MockMvcBuilders.webAppContextSetup(context).build();
    }

    @Test
    void listsAllTypesFromTheScriptInOrder() throws Exception {
        mvc.perform(get("/api/types"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(18)))
                .andExpect(jsonPath("$[0].id").value(0))
                .andExpect(jsonPath("$[0].name").value("Typeless"))
                .andExpect(jsonPath("$[5].name").value("Electric"));
    }

    @Test
    void listsTrainersWithTheirPokemonIds() throws Exception {
        mvc.perform(get("/api/trainers"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(12)))
                .andExpect(jsonPath("$[0].name").value("Ash"))
                .andExpect(jsonPath("$[0].badges").value(9))
                .andExpect(jsonPath("$[0].pokemonIds[0]").value(25));
    }

    @Test
    void keepsRepeatedPokemonInATeam() throws Exception {
        mvc.perform(get("/api/trainers"))
                .andExpect(jsonPath("$[5].name").value("Koga"))
                .andExpect(jsonPath("$[5].pokemonIds", contains(48, 48, 48, 49)));
    }

    @Test
    void typesAndTrainersAreReadOnly() throws Exception {
        mvc.perform(post("/api/types").contentType("application/json").content("{}"))
                .andExpect(status().isMethodNotAllowed());
        mvc.perform(post("/api/trainers").contentType("application/json").content("{}"))
                .andExpect(status().isMethodNotAllowed());
    }
}
