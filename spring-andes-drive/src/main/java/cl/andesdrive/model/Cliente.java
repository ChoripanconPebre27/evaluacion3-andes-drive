package cl.andesdrive.model;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.*;

@Entity
@Table(name = "clientes")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "Conductor habilitado para arrendar vehículos")
public class Cliente {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Schema(description = "ID único del cliente", example = "1", accessMode = Schema.AccessMode.READ_ONLY)
    private Long id;

    @NotBlank(message = "El nombre completo es obligatorio")
    @Schema(description = "Nombre del conductor", example = "Sebastián Paredes")
    private String nombreCompleto;

    @NotBlank(message = "La licencia de conducir es obligatoria")
    @Schema(description = "Número o folio de licencia de conducir vigente", example = "LIC-99887766")
    private String licenciaConducir;

    @NotBlank(message = "El correo electrónico es obligatorio")
    @Email(message = "Debe ingresar un correo válido")
    @Schema(description = "Email del conductor", example = "s.paredes@correo.cl")
    private String email;

    @NotBlank(message = "El teléfono es obligatorio")
    @Schema(description = "Teléfono de contacto", example = "+56944332211")
    private String telefono;
}