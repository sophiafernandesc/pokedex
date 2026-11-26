package br.pucminas.diaw.pokedex.service;

import java.util.List;

import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import br.pucminas.diaw.pokedex.model.Trainer;
import br.pucminas.diaw.pokedex.repository.TrainerRepository;

/** Consulta dos treinadores, somente leitura. */
@Service
public class TrainerService {

    private final TrainerRepository trainerRepository;

    public TrainerService(TrainerRepository trainerRepository) {
        this.trainerRepository = trainerRepository;
    }

    /**
     * Os {@code pokemonIds} saem como estão no banco: podem ter repetições
     * (como no script) e IDs de Pokémon já excluídos pela API.
     */
    public List<Trainer> findAll() {
        return trainerRepository.findAll(Sort.by("id"));
    }
}
