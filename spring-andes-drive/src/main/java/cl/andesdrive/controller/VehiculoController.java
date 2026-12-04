package cl.andesdrive.controller;

import cl.andesdrive.model.Vehiculo;
import cl.andesdrive.service.VehiculoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/vehiculos")
@RequiredArgsConstructor
@Tag(name = "2. Flota Vehicular", description = "Administración de vehículos, disponibilidad y tarifas diarias")
public class VehiculoController {

    private final VehiculoService vehiculoService;

    @Operation(summary = "Listar toda la flota vehicular")
    @ApiResponse(responseCode = "200", description = "Flota completa obtenida")
    @GetMapping
    public ResponseEntity<List<Vehiculo>> listarVehiculos() {
        return ResponseEntity.ok(vehiculoService.listarVehiculos());
    }

    @Operation(summary = "Listar solo vehículos disponibles", description = "Filtra los vehículos con estado DISPONIBLE listos para arriendo.")
    @ApiResponse(responseCode = "200", description = "Vehículos disponibles obtenidos")
    @GetMapping("/disponibles")
    public ResponseEntity<List<Vehiculo>> listarVehiculosDisponibles() {
        return ResponseEntity.ok(vehiculoService.listarVehiculosDisponibles());
    }

    @Operation(summary = "Filtrar vehículos por sucursal")
    @GetMapping("/sucursal/{sucursalId}")
    public ResponseEntity<List<Vehiculo>> listarVehiculosPorSucursal(
            @Parameter(description = "ID de la sucursal", example = "1") @PathVariable Long sucursalId) {
        return ResponseEntity.ok(vehiculoService.listarVehiculosPorSucursal(sucursalId));
    }

    @Operation(summary = "Obtener vehículo por ID")
    @GetMapping("/{id}")
    public ResponseEntity<Vehiculo> obtenerVehiculo(
            @Parameter(description = "ID del vehículo", example = "1") @PathVariable Long id) {
        return ResponseEntity.ok(vehiculoService.obtenerVehiculo(id));
    }

    @Operation(summary = "Incorporar nuevo vehículo a la flota")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Vehículo registrado"),
            @ApiResponse(responseCode = "400", description = "Datos inválidos o sucursal inexistente")
    })
    @PostMapping
    public ResponseEntity<Vehiculo> crearVehiculo(@Valid @RequestBody Vehiculo vehiculo) {
        return ResponseEntity.status(HttpStatus.CREATED).body(vehiculoService.guardarVehiculo(vehiculo));
    }

    @Operation(summary = "Actualizar datos o estado de un vehículo")
    @PutMapping("/{id}")
    public ResponseEntity<Vehiculo> actualizarVehiculo(
            @Parameter(description = "ID del vehículo", example = "1") @PathVariable Long id,
            @Valid @RequestBody Vehiculo vehiculo) {
        return ResponseEntity.ok(vehiculoService.actualizarVehiculo(id, vehiculo));
    }

    @Operation(summary = "Eliminar vehículo de la flota")
    @ApiResponse(responseCode = "204", description = "Vehículo eliminado")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminarVehiculo(
            @Parameter(description = "ID del vehículo", example = "1") @PathVariable Long id) {
        vehiculoService.eliminarVehiculo(id);
        return ResponseEntity.noContent().build();
    }
}