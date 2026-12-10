'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  addReceivedAction,
  addSpentAction,
  deleteReceivedAction,
  deleteSpentAction,
  loadLedgerAction,
} from '@/lib/expenses/actions';
import { EMPTY_LEDGER } from '@/lib/expenses/constants';
import type { ActionResult, Ledger, ReceivedEntry, ReceivedInput, SpentEntry, SpentInput } from '@/lib/expenses/types';


export function useLedger() {
  const [ledger, setLedger] = useState<Ledger>(EMPTY_LEDGER);
  const [isReady, setIsReady] = useState(false);
  const [loadErrorMessage, setLoadErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let isCancelled = false;
    loadLedgerAction().then((result) => {
      if (isCancelled) return;
      if (result.ok) setLedger(result.data);
      else setLoadErrorMessage(result.message);
      setIsReady(true);
    });
    return () => {
      isCancelled = true;
    };
  }, []);

  const addReceived = useCallback(async (input: ReceivedInput): Promise<ActionResult<ReceivedEntry>> => {
    const result = await addReceivedAction(input);
    if (result.ok) setLedger((current) => ({ ...current, received: [result.data, ...current.received] }));
    return result;
  }, []);

  const addSpent = useCallback(async (input: SpentInput): Promise<ActionResult<SpentEntry>> => {
    const result = await addSpentAction(input);
    if (result.ok) setLedger((current) => ({ ...current, spent: [result.data, ...current.spent] }));
    return result;
  }, []);

  const removeReceived = useCallback(async (id: string): Promise<ActionResult> => {
    const result = await deleteReceivedAction(id);
    if (result.ok) {
      setLedger((current) => ({ ...current, received: current.received.filter((entry) => entry.id !== id) }));
    }
    return result;
  }, []);

  const removeSpent = useCallback(async (id: string): Promise<ActionResult> => {
    const result = await deleteSpentAction(id);
    if (result.ok) {
      setLedger((current) => ({ ...current, spent: current.spent.filter((entry) => entry.id !== id) }));
    }
    return result;
  }, []);

  return { ledger, isReady, loadErrorMessage, addReceived, addSpent, removeReceived, removeSpent };
}