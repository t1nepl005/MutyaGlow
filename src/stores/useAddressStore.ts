import { create } from 'zustand';
import type { Address } from '../models';
import * as addressService from '../services/addresses';

interface AddressState {
  addresses: Address[];
  loading: boolean;
  error: string | null;

  loadAddresses: () => Promise<void>;
  addAddress: (data: Omit<Address, 'id' | 'user_id' | 'created_at'>) => Promise<Address>;
  updateAddress: (id: string, updates: Partial<Address>) => Promise<void>;
  deleteAddress: (id: string) => Promise<void>;
  setDefault: (id: string) => Promise<void>;
}

export const useAddressStore = create<AddressState>((set, get) => ({
  addresses: [],
  loading: false,
  error: null,

  loadAddresses: async () => {
    set({ loading: true, error: null });
    try {
      const addresses = await addressService.fetchAddresses();
      set({ addresses, loading: false });
    } catch (error: any) {
      set({ error: error.message, loading: false });
    }
  },

  addAddress: async (data) => {
    try {
      const newAddress = await addressService.createAddress(data);
      set((state) => ({ addresses: [...state.addresses, newAddress] }));
      return newAddress;
    } catch (error: any) {
      set({ error: error.message });
      throw error;
    }
  },

  updateAddress: async (id, updates) => {
    try {
      const updated = await addressService.updateAddress(id, updates);
      set((state) => ({
        addresses: state.addresses.map((a) => (a.id === id ? updated : a)),
      }));
    } catch (error: any) {
      set({ error: error.message });
      throw error;
    }
  },

  deleteAddress: async (id) => {
    try {
      await addressService.deleteAddress(id);
      set((state) => ({
        addresses: state.addresses.filter((a) => a.id !== id),
      }));
    } catch (error: any) {
      set({ error: error.message });
      throw error;
    }
  },

  setDefault: async (id) => {
    try {
      await addressService.setDefaultAddress(id);
      // Reload to get server-side default state (ensures only one default)
      await get().loadAddresses();
    } catch (error: any) {
      set({ error: error.message });
      throw error;
    }
  },
}));
