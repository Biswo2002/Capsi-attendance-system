import React, { useCallback, useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import SplashScreen from '$/screens/public/SplashScreen';
import AuthStack from '$/routes/public/AuthStack';
import PrivateRoutes from '$/routes/private';
import { useAuth } from '$/context/AuthContext';
import AppStorage, { appStorageReady } from '$/utils/AppStorage';
import { STORAGE_KEYS } from '$/utils/storageKeys';
import { loadOfficeOverride } from '$/services/attendanceStorage';
import { setOffice } from '$/redux/slices/officeSlice';

const Routes = () => {
  const dispatch = useDispatch();
  const { session, hydrated } = useAuth();
  const [splashDone, setSplashDone] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const hydrate = async () => {
      await appStorageReady;
      const override = await loadOfficeOverride();
      if (!cancelled && override) {
        dispatch(setOffice(override));
      }
    };
    hydrate().catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [dispatch]);

  const handleSplashComplete = useCallback(async () => {
    await appStorageReady;
    await AppStorage.setItem(STORAGE_KEYS.CORE_BOOTSTRAP_COMPLETE, true);
    setSplashDone(true);
  }, []);

  if (!splashDone || !hydrated) {
    return <SplashScreen onComplete={handleSplashComplete} />;
  }

  if (!session) {
    return <AuthStack />;
  }

  return <PrivateRoutes />;
};

export default Routes;
