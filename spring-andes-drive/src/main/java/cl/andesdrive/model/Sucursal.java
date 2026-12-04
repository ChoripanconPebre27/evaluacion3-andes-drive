package cl.andesdrive.model;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import lombok.*;

@Entity
@Table(name = "sucursales")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "Sucursal física de retiro y entrega de vehículos AndesDrive")
public class Sucursal {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Schema(description = "ID único de la sucursal", example = "1", accessMode = Schema.AccessMode.READ_ONLY)
    private Long id;

    @NotBlank(message = "El nombre de la sucursal es obligatorio")
    @Schema(description = "Nombre comercial de la sucursal", example = "Sucursal Aeropuerto SCL")
    private String nombre;

    @NotBlank(message = "La ciudad es obligatoria")
    @Schema(description = "Ciudad donde opera la sucursal", example = "Santiago")
    private String ciudad;

    @NotBlank(message = "La dirección es obligatoria")
    @Schema(description = "Dirección física", example = "Av. Armando Cortínez Norte 1704")
    private String direccion;

    @NotBlank(message = "El teléfono es obligatorio")
    @Schema(description = "Teléfono de contacto", example = "+56226019000")
    private String telefono;
}