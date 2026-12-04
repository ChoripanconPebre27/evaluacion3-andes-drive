package cl.andesdrive.service;

import cl.andesdrive.model.Arriendo;
import cl.andesdrive.model.InspeccionDevolucion;
import cl.andesdrive.model.Vehiculo;
import cl.andesdrive.repository.ArriendoRepository;
import cl.andesdrive.repository.InspeccionDevolucionRepository;
import cl.andesdrive.repository.VehiculoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class InspeccionDevolucionService {

    private final InspeccionDevolucionRepository inspeccionRepo;
    private final ArriendoRepository arriendoRepo;
    private final VehiculoRepository vehiculoRepo;
    private final ArriendoService arriendoService;

    public List<InspeccionDevolucion> listarInspecciones() {
        return inspeccionRepo.findAll();
    }

    @Transactional
    public InspeccionDevolucion registrarInspeccion(InspeccionDevolucion inspeccion) {
        Arriendo arriendo = arriendoService.obtenerArriendo(inspeccion.getArriendo().getId());

        if (!"ACTIVO".equalsIgnoreCase(arriendo.getEstado())) {
            throw new RuntimeException("El contrato de arriendo ya se encuentra finalizado.");
        }

        // Sumar multa al monto total si existe
        double multa = (inspeccion.getMultaAtrasoODanos() != null) ? inspeccion.getMultaAtrasoODanos() : 0.0;
        arriendo.setMontoTotal(arriendo.getMontoTotal() + multa);
        arriendo.setEstado("FINALIZADO");
        arriendoRepo.save(arriendo);

        // Liberar vehículo nuevamente a DISPONIBLE
        Vehiculo vehiculo = arriendo.getVehiculo();
        vehiculo.setEstado("DISPONIBLE");
        vehiculoRepo.save(vehiculo);

        inspeccion.setArriendo(arriendo);
        inspeccion.setMultaAtrasoODanos(multa);
        if (inspeccion.getFechaEntregaReal() == null || inspeccion.getFechaEntregaReal().isBlank()) {
            inspeccion.setFechaEntregaReal(LocalDate.now().toString());
        }

        return inspeccionRepo.save(inspeccion);
    }
}