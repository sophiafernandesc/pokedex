package br.pucminas.diaw.pokedex.service;

import java.util.List;

import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import br.pucminas.diaw.pokedex.model.PokemonType;
import br.pucminas.diaw.pokedex.repository.PokemonTypeRepository;

/** Consulta dos tipos. São dados de referência: a API não os altera. */
@Service
public class PokemonTypeService {

    private final PokemonTypeRepository typeRepository;

    public PokemonTypeService(PokemonTypeRepository typeRepository) {
        this.typeRepository = typeRepository;
    }

    /** Todos os tipos do script, inclusive os que nenhum Pokémon usa (Typeless, Dark). */
    public List<PokemonType> findAll() {
        return typeRepository.findAll(Sort.by("id"));
    }
}
