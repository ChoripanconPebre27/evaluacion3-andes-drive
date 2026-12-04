package cl.andesdrive.repository;

import cl.andesdrive.model.Vehiculo;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface VehiculoRepository extends JpaRepository<Vehiculo, Long> {
    List<Vehiculo> findByEstado(String estado);
    List<Vehiculo> findBySucursalId(Long sucursalId);
}