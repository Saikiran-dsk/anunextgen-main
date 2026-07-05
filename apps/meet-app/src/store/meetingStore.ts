import { create } from 'zustand';

interface Participant {
  id: string;
  name: string;
  isMuted: boolean;
  isVideoOff: boolean;
  isSharingScreen: boolean;
}

interface MeetState {
  isInMeeting: boolean;
  currentMeetingId: string | null;
  participants: Participant[];
  isMuted: boolean;
  isVideoOff: boolean;
  isSharingScreen: boolean;
  isRecording: boolean;
  
  setInMeeting: (val: boolean) => void;
  setMeetingId: (id: string | null) => void;
  toggleMute: () => void;
  toggleVideo: () => void;
  toggleScreenShare: () => void;
  toggleRecording: () => void;
  addParticipant: (p: Participant) => void;
  removeParticipant: (id: string) => void;
}

export const useMeetStore = create<MeetState>((set) => ({
  isInMeeting: false,
  currentMeetingId: null,
  participants: [],
  isMuted: false,
  isVideoOff: false,
  isSharingScreen: false,
  isRecording: false,

  setInMeeting: (isInMeeting) => set({ isInMeeting }),
  setMeetingId: (currentMeetingId) => set({ currentMeetingId }),
  toggleMute: () => set((state) => ({ isMuted: !state.isMuted })),
  toggleVideo: () => set((state) => ({ isVideoOff: !state.isVideoOff })),
  toggleScreenShare: () => set((state) => ({ isSharingScreen: !state.isSharingScreen })),
  toggleRecording: () => set((state) => ({ isRecording: !state.isRecording })),
  addParticipant: (participant) => set((state) => ({ 
    participants: [...state.participants.filter(p => p.id !== participant.id), participant] 
  })),
  removeParticipant: (id) => set((state) => ({ 
    participants: state.participants.filter(p => p.id !== id) 
  })),
}));
