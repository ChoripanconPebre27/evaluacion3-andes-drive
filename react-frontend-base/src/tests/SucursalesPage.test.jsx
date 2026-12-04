import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { sucursalService, vehiculoService } from '../api/entidadService';
import SucursalesPage from '../pages/SucursalesPage';

vi.mock('../api/entidadService', () => ({
  sucursalService: {
    listar: vi.fn(),
    crear: vi.fn(),
    eliminar: vi.fn(),
  },
  vehiculoService: {
    listar: vi.fn(),
  },
}));

const SUCURSAL_CENTRAL = {
  id: 1,
  nombre: 'Sede Central',
  ciudad: 'Santiago',
  direccion: 'Av. Alameda 100',
  telefono: '+56221234567',
};

describe('SucursalesPage (CU-01)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renderiza la lista de sucursales obtenida desde el backend', async () => {
    sucursalService.listar.mockResolvedValueOnce([SUCURSAL_CENTRAL]);

    render(<SucursalesPage />);

    expect(await screen.findByText('Sede Central')).toBeInTheDocument();
    expect(screen.getByText('Santiago')).toBeInTheDocument();
    expect(screen.getByText('+56221234567')).toBeInTheDocument();
  });

  it('envía el formulario y recarga la tabla', async () => {
    const user = userEvent.setup();
    sucursalService.listar
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([
        { id: 2, nombre: 'Sede Sur', ciudad: 'Puerto Varas', direccion: 'Santa Rosa 450', telefono: '+56652234455' },
      ]);
    sucursalService.crear.mockResolvedValueOnce({ id: 2, nombre: 'Sede Sur' });

    render(<SucursalesPage />);

    await user.type(screen.getByLabelText(/Nombre/i), 'Sede Sur');
    await user.type(screen.getByLabelText(/Ciudad/i), 'Puerto Varas');
    await user.type(screen.getByLabelText(/Dirección/i), 'Santa Rosa 450');
    await user.type(screen.getByLabelText(/Teléfono/i), '+56652234455');
    await user.click(screen.getByRole('button', { name: /Guardar Sucursal/i }));

    await waitFor(() => {
      expect(sucursalService.crear).toHaveBeenCalledWith({
        nombre: 'Sede Sur',
        ciudad: 'Puerto Varas',
        direccion: 'Santa Rosa 450',
        telefono: '+56652234455',
      });
    });
    expect(await screen.findByText('Sede Sur')).toBeInTheDocument();
  });

  it('muestra alerta de error cuando el backend rechaza la operación (HTTP 400)', async () => {
    const user = userEvent.setup();
    sucursalService.listar.mockResolvedValueOnce([]);
    sucursalService.crear.mockRejectedValueOnce(
      new Error('nombre: El nombre de la sucursal es obligatorio')
    );

    render(<SucursalesPage />);

    await user.click(screen.getByRole('button', { name: /Guardar Sucursal/i }));

    const alerta = await screen.findByRole('alert');
    expect(alerta).toHaveTextContent('El nombre de la sucursal es obligatorio');
  });

  it('bloquea la eliminación de una sucursal con vehículos asignados', async () => {
    const user = userEvent.setup();
    sucursalService.listar.mockResolvedValueOnce([SUCURSAL_CENTRAL]);
    vehiculoService.listar.mockResolvedValueOnce([{ id: 10, patente: 'SX-KL-42', sucursal: { id: 1 } }]);

    render(<SucursalesPage />);

    await user.click(await screen.findByRole('button', { name: /Eliminar/i }));

    const alerta = await screen.findByRole('alert');
    expect(alerta).toHaveTextContent('tiene 1 vehículo(s) asignado(s)');
    expect(sucursalService.eliminar).not.toHaveBeenCalled();
  });

  it('elimina una sucursal sin vehículos', async () => {
    const user = userEvent.setup();
    sucursalService.listar.mockResolvedValueOnce([SUCURSAL_CENTRAL]).mockResolvedValueOnce([]);
    vehiculoService.listar.mockResolvedValueOnce([]);
    sucursalService.eliminar.mockResolvedValueOnce();

    render(<SucursalesPage />);

    await user.click(await screen.findByRole('button', { name: /Eliminar/i }));

    await waitFor(() => {
      expect(sucursalService.eliminar).toHaveBeenCalledWith(1);
    });
    expect(await screen.findByText(/eliminada/i)).toBeInTheDocument();
  });
});
