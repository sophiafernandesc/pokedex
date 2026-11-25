package br.pucminas.diaw.pokedex.repository;

import org.springframework.data.mongodb.repository.MongoRepository;

import br.pucminas.diaw.pokedex.model.Trainer;

public interface TrainerRepository extends MongoRepository<Trainer, Integer> {
}
