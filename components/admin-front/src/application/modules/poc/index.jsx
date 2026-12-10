import React from 'react';
import ScienceIcon from '@mui/icons-material/Science';

import PocList from './pages/PocList';

// PoC playground: a sidebar item and page that open in-progress PoCs (dialogs etc.) with
// mock data, so the real screens never need PoC-only buttons.
export default {
  routes: [
    {
      path: '/poc',
      component: PocList,
      title: 'PoC'
    }
  ],
  navigation: [
    {
      id: 'PoC',
      path: '/poc',
      icon: <ScienceIcon />
    }
  ]
};
