import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { arriendoService, clienteService } from '../api/entidadService';
import ConductoresPage from '../pages/ConductoresPage';

// El mock tiene exactamente lo que la página importa y llama.
vi.mock('../api/entidadService', () => ({
  clienteService: {
    listar: vi.fn(),
    crear: vi.fn(),
    eliminar: vi.fn(),
  },
  arriendoService: {
    listar: vi.fn(),
  },
}));

const conductorDiego = {
  id: 1,
  nombreCompleto: 'Diego Arancibia',
  licenciaConducir: 'CL-8877665',
  email: 'diego.arancibia@email.cl',
  telefono: '+56977889900',
};

const llenarFormulario = async (user, licencia = 'LIC-12345678') => {
  await user.type(screen.getByLabelText('Nombre completo'), '  Camila Rojas  ');
  await user.type(screen.getByLabelText('Licencia de conducir'), licencia);
  await user.type(screen.getByLabelText('Correo electrónico'), 'camila.rojas@correo.cl');
  await user.type(screen.getByLabelText('Teléfono'), '+56912345678');
};

describe('ConductoresPage (CU-02)', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    // cargarConductores corre al montar y tras cada acción: por eso sin "Once".
    clienteService.listar.mockResolvedValue([conductorDiego]);
    arriendoService.listar.mockResolvedValue([]);
  });

  it('renderiza la lista de conductores obtenida desde el backend', async () => {
    render(<ConductoresPage />);

    expect(await screen.findByText('Diego Arancibia')).toBeInTheDocument();
    expect(screen.getByText('CL-8877665')).toBeInTheDocument();
    expect(screen.getByText('diego.arancibia@email.cl')).toBeInTheDocument();
  });

  it('registra un conductor con los datos sin espacios extra y recarga la tabla', async () => {
    const user = userEvent.setup();
    const camila = {
      id: 2,
      nombreCompleto: 'Camila Rojas',
      licenciaConducir: 'LIC-12345678',
      email: 'camila.rojas@correo.cl',
      telefono: '+56912345678',
    };
    clienteService.crear.mockResolvedValueOnce(camila);

    render(<ConductoresPage />);
    await screen.findByText('Diego Arancibia');

    clienteService.listar.mockResolvedValue([conductorDiego, camila]);
    await llenarFormulario(user);
    await user.click(screen.getByRole('button', { name: /Registrar Conductor/i }));

    await waitFor(() => {
      expect(clienteService.crear).toHaveBeenCalledWith({
        nombreCompleto: 'Camila Rojas',
        licenciaConducir: 'LIC-12345678',
        email: 'camila.rojas@correo.cl',
        telefono: '+56912345678',
      });
    });
    expect(await screen.findByText('Conductor "Camila Rojas" registrado.')).toBeInTheDocument();
    expect(screen.getByText('LIC-12345678')).toBeInTheDocument();
  });

  it('muestra alerta de error cuando el backend rechaza el correo (HTTP 400)', async () => {
    const user = userEvent.setup();
    clienteService.crear.mockRejectedValueOnce(new Error('email: Debe ingresar un correo válido'));

    render(<ConductoresPage />);
    await screen.findByText('Diego Arancibia');

    await llenarFormulario(user);
    await user.click(screen.getByRole('button', { name: /Registrar Conductor/i }));

    const alerta = await screen.findByRole('alert');
    expect(alerta).toHaveTextContent('Debe ingresar un correo válido');
  });

  it('bloquea una licencia repetida sin llamar al backend', async () => {
    const user = userEvent.setup();

    render(<ConductoresPage />);
    await screen.findByText('Diego Arancibia');

    // En minúsculas: la comparación no distingue mayúsculas.
    await llenarFormulario(user, 'cl-8877665');
    await user.click(screen.getByRole('button', { name: /Registrar Conductor/i }));

    const alerta = await screen.findByRole('alert');
    expect(alerta).toHaveTextContent('Ya existe un conductor con la licencia cl-8877665');
    expect(clienteService.crear).not.toHaveBeenCalled();
  });

  it('bloquea la eliminación de un conductor con contratos de arriendo', async () => {
    const user = userEvent.setup();
    arriendoService.listar.mockResolvedValue([{ id: 1, estado: 'ACTIVO', cliente: { id: 1 } }]);

    render(<ConductoresPage />);
    await user.click(await screen.findByRole('button', { name: /Eliminar/i }));

    const alerta = await screen.findByRole('alert');
    expect(alerta).toHaveTextContent('tiene 1 contrato(s) de arriendo');
    expect(clienteService.eliminar).not.toHaveBeenCalled();
  });

  it('elimina un conductor sin arriendos y recarga la tabla', async () => {
    const user = userEvent.setup();
    clienteService.eliminar.mockResolvedValueOnce();

    render(<ConductoresPage />);
    await screen.findByText('Diego Arancibia');

    clienteService.listar.mockResolvedValue([]);
    await user.click(screen.getByRole('button', { name: /Eliminar/i }));

    await waitFor(() => {
      expect(clienteService.eliminar).toHaveBeenCalledWith(1);
    });
    expect(await screen.findByText('Conductor "Diego Arancibia" eliminado.')).toBeInTheDocument();
    expect(screen.getByText('No hay conductores registrados.')).toBeInTheDocument();
  });
});
