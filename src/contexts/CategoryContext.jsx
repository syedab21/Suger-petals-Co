import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  createCategory,
  deleteCategory,
  fetchCategories,
  readCachedCategories,
} from '../api/categoryService';

const CategoryContext = createContext(null);

export function CategoryProvider({ children }) {
  const [categories, setCategories] = useState(() => readCachedCategories());
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const list = await fetchCategories();
      setCategories(list);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addCategory = async (payload) => {
    const created = await createCategory(payload);
    await refresh();
    return created;
  };

  const removeCategory = async (id) => {
    await deleteCategory(id);
    await refresh();
  };

  return (
    <CategoryContext.Provider
      value={{ categories, loading, refresh, addCategory, removeCategory }}
    >
      {children}
    </CategoryContext.Provider>
  );
}

export function useCategories() {
  const ctx = useContext(CategoryContext);
  if (!ctx) throw new Error('useCategories must be used within CategoryProvider');
  return ctx;
}
