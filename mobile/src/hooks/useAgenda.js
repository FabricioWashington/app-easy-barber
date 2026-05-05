import { useState, useCallback } from 'react';
import { getAgenda } from '../services/agendaService';
import { toDateParam } from '../utils/dateHelpers';

export function useAgenda() {
  const [agendamentos, setAgendamentos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());

  const refresh = useCallback(async (date) => {
    const target = date || selectedDate;
    setLoading(true);
    try {
      setAgendamentos(await getAgenda(toDateParam(target)));
    } finally {
      setLoading(false);
    }
  }, [selectedDate]);

  function changeDate(date) {
    setSelectedDate(date);
    refresh(date);
  }

  return { agendamentos, loading, selectedDate, refresh, changeDate };
}
