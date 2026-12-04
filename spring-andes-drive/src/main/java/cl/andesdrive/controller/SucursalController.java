package cl.andesdrive.controller;

import cl.andesdrive.model.Sucursal;
import cl.andesdrive.service.SucursalService;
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
@RequestMapping("/api/v1/sucursales")
@RequiredArgsConstructor
@Tag(name = "1. Sucursales", description = "Gestión de oficinas y puntos de entrega de vehículos")
public class SucursalController {

    private final SucursalService sucursalService;

    @Operation(summary = "Listar todas las sucursales")
    @ApiResponse(responseCode = "200", description = "Lista de sucursales obtenida")
    @GetMapping
    public ResponseEntity<List<Sucursal>> listarSucursales() {
        return ResponseEntity.ok(sucursalService.listarSucursales());
    }

    @Operation(summary = "Obtener sucursal por ID")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Sucursal encontrada"),
            @ApiResponse(responseCode = "400", description = "Sucursal no encontrada")
    })
    @GetMapping("/{id}")
    public ResponseEntity<Sucursal> obtenerSucursal(
            @Parameter(description = "ID de la sucursal", example = "1") @PathVariable Long id) {
        return ResponseEntity.ok(sucursalService.obtenerSucursal(id));
    }

    @Operation(summary = "Registrar una nueva sucursal")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Sucursal creada"),
            @ApiResponse(responseCode = "400", description = "Datos inválidos")
    })
    @PostMapping
    public ResponseEntity<Sucursal> crearSucursal(@Valid @RequestBody Sucursal sucursal) {
        return ResponseEntity.status(HttpStatus.CREATED).body(sucursalService.guardarSucursal(sucursal));
    }

    @Operation(summary = "Actualizar una sucursal")
    @PutMapping("/{id}")
    public ResponseEntity<Sucursal> actualizarSucursal(
            @Parameter(description = "ID de la sucursal", example = "1") @PathVariable Long id,
            @Valid @RequestBody Sucursal sucursal) {
        return ResponseEntity.ok(sucursalService.actualizarSucursal(id, sucursal));
    }

    @Operation(summary = "Eliminar una sucursal")
    @ApiResponse(responseCode = "204", description = "Sucursal eliminada")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminarSucursal(
            @Parameter(description = "ID de la sucursal", example = "1") @PathVariable Long id) {
        sucursalService.eliminarSucursal(id);
        return ResponseEntity.noContent().build();
    }
}