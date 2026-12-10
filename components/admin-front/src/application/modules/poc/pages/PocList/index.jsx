import React from 'react';
import PropTypes from 'prop-types';
import { Box, Button, Typography } from '@mui/material';

import LeftSidebarLayout from 'layouts/LeftSidebar';
import MissingTranslationKeysDialog from 'components/MissingTranslationKeysDialog';

import pocMissingKeyErrors from '../../mocks/missingTranslationKeys';

// Playground for PoCs: each one gets a card here with its own triggers, so the real
// screens stay exactly as they are on main. English-only on purpose (dev tool, not product UI).
const PocCard = ({ ticket, title, description, children }) => (
  <Box
    component="section"
    sx={{
      p: 3,
      border: 1,
      borderColor: 'divider',
      borderRadius: 1
    }}
  >
    <Typography variant="overline" color="text.secondary">
      {ticket}
    </Typography>
    <Typography variant="h6" component="h2">
      {title}
    </Typography>
    <Typography variant="body2" color="text.secondary" sx={{ mt: 1, mb: 2 }}>
      {description}
    </Typography>
    <Box sx={{ display: 'flex', flexWrap: 'wrap' }}>{children}</Box>
  </Box>
);

PocCard.propTypes = {
  ticket: PropTypes.string.isRequired,
  title: PropTypes.string.isRequired,
  description: PropTypes.string.isRequired,
  children: PropTypes.node.isRequired
};

const PocList = ({ location }) => {
  const [missingKeyErrors, setMissingKeyErrors] = React.useState(null);
  const closeMissingKeys = () => setMissingKeyErrors(null);

  return (
    <LeftSidebarLayout location={location} title="PoC">
      <Box sx={{ display: 'grid', gap: 3, maxWidth: 720 }}>
        <PocCard
          ticket="BL-566"
          title="Missing translation keys dialog"
          description="Shown when a process or custom interface import uses translation keys this environment doesn't have. Opens with mock import errors, including long keys and keys shared by several elements."
        >
          <Button variant="outlined" onClick={() => setMissingKeyErrors(pocMissingKeyErrors(6))}>
            6 missing keys
          </Button>
          <Button variant="outlined" onClick={() => setMissingKeyErrors(pocMissingKeyErrors(25))}>
            25 missing keys
          </Button>
        </PocCard>
      </Box>

      <MissingTranslationKeysDialog
        open={!!missingKeyErrors}
        errors={missingKeyErrors || []}
        onClose={closeMissingKeys}
        onImport={closeMissingKeys}
      />
    </LeftSidebarLayout>
  );
};

PocList.propTypes = {
  location: PropTypes.object.isRequired
};

export default PocList;
