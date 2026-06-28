import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface PendingTransaction {
  id?: string; // local temp uuid
  amount: number;
  type: 'income' | 'expense';
  category_id: number;
  merchant: string;
  payment_method: string;
  date: string;
  notes?: string;
  tags?: string[];
}

interface SyncState {
  pendingTransactions: PendingTransaction[];
  isOnline: boolean;
}

const initialState: SyncState = {
  pendingTransactions: [],
  isOnline: true,
};

const syncSlice = createSlice({
  name: 'sync',
  initialState,
  reducers: {
    queueTransaction(state, action: PayloadAction<PendingTransaction>) {
      state.pendingTransactions.push(action.payload);
    },
    clearQueue(state) {
      state.pendingTransactions = [];
    },
    setOnlineStatus(state, action: PayloadAction<boolean>) {
      state.isOnline = action.payload;
    }
  }
});

export const { queueTransaction, clearQueue, setOnlineStatus } = syncSlice.actions;
export default syncSlice.reducer;
