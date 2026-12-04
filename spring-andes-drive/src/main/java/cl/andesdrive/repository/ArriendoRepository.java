package cl.andesdrive.repository;

import cl.andesdrive.model.Arriendo;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ArriendoRepository extends JpaRepository<Arriendo, Long> {
    List<Arriendo> findByEstado(String estado);
}