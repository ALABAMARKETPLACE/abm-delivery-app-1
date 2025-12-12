import { create } from "zustand";

export interface Invitation {
  id: string;
  driverId: string;
  companyId: string;
  driverName: string;
  companyName: string;
  message?: string;
  status: "pending" | "accepted" | "rejected";
  createdAt: string;
  expiresAt: string;
}

interface InvitationState {
  invitations: Invitation[];
  sentInvitations: Invitation[];
  isLoading: boolean;
  error: string | null;

  setInvitations: (invitations: Invitation[]) => void;
  setSentInvitations: (invitations: Invitation[]) => void;
  addInvitation: (invitation: Invitation) => void;
  addSentInvitation: (invitation: Invitation) => void;
  updateInvitation: (id: string, updates: Partial<Invitation>) => void;
  removeInvitation: (id: string) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

export const useInvitationStore = create<InvitationState>((set) => ({
  invitations: [],
  sentInvitations: [],
  isLoading: false,
  error: null,

  setInvitations: (invitations) => set({ invitations }),

  setSentInvitations: (sentInvitations) => set({ sentInvitations }),

  addInvitation: (invitation) =>
    set((state) => ({
      invitations: [invitation, ...state.invitations],
    })),

  addSentInvitation: (invitation) =>
    set((state) => ({
      sentInvitations: [invitation, ...state.sentInvitations],
    })),

  updateInvitation: (id, updates) =>
    set((state) => ({
      invitations: state.invitations.map((inv) =>
        inv.id === id ? { ...inv, ...updates } : inv
      ),
      sentInvitations: state.sentInvitations.map((inv) =>
        inv.id === id ? { ...inv, ...updates } : inv
      ),
    })),

  removeInvitation: (id) =>
    set((state) => ({
      invitations: state.invitations.filter((inv) => inv.id !== id),
      sentInvitations: state.sentInvitations.filter((inv) => inv.id !== id),
    })),

  setLoading: (isLoading) => set({ isLoading }),

  setError: (error) => set({ error }),

  reset: () =>
    set({
      invitations: [],
      sentInvitations: [],
      error: null,
    }),
}));
