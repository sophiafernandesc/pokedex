package br.pucminas.diaw.pokedex.repository;

import org.springframework.data.mongodb.repository.MongoRepository;

import br.pucminas.diaw.pokedex.model.PokemonType;

public interface PokemonTypeRepository extends MongoRepository<PokemonType, Integer> {
}
