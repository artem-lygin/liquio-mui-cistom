import React from 'react';
import PropTypes from 'prop-types';
import { translate } from 'react-translate';
import { Box, Button, Collapse, FormControlLabel, Switch, Typography } from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ConfirmDialog from 'components/ConfirmDialog';

// BL-566: import errors of type 'localization-key'.
// Process:          { type, key, workflowId, elementId, elementName }
// Custom interface: { type, key, route, name }
const locationLabel = ({ elementId, elementName, route, name }) => {
  const id = elementId || route;
  const label = elementName || name;
  return [id, label ? `«${label}»` : null].filter(Boolean).join(' ');
};

// One row per key; a key used by several elements lists every place it's used.
export const groupByKey = (errors = []) => {
  const groups = new Map();
  errors.forEach((error) => {
    if (!groups.has(error.key)) groups.set(error.key, []);
    const location = locationLabel(error);
    if (location) groups.get(error.key).push(location);
  });
  return Array.from(groups, ([key, locations]) => ({ key, locations }));
};

const MissingTranslationKeysDialog = ({ t, open, errors, onClose, onImport }) => {
  const [expanded, setExpanded] = React.useState(false);
  const [ignoreMissing, setIgnoreMissing] = React.useState(false);
  const keys = React.useMemo(() => groupByKey(errors), [errors]);

  // Every time the dialog reopens, start collapsed and with the toggle off again.
  React.useEffect(() => {
    if (open) {
      setExpanded(false);
      setIgnoreMissing(false);
    }
  }, [open]);

  return (
    <ConfirmDialog
      open={open}
      title={t('Title')}
      handleClose={onClose}
      handleConfirm={onImport}
      acceptButtonText={t('Import')}
      acceptButtonDisabled={!ignoreMissing}
      actionsStart={
        <FormControlLabel
          control={
            <Switch
              checked={ignoreMissing}
              onChange={({ target: { checked } }) => setIgnoreMissing(checked)}
            />
          }
          label={t('IgnoreMissingKeys')}
        />
      }
    >
      {/* Extra inset on top of the theme's 12px DialogContent padding. */}
      <Box sx={{ p: 3 }}>
        <Typography>{t('Description')}</Typography>

        <Box
          sx={{
            my: 2,
            // Same surface as text fields: a step darker than the dialog itself.
            bgcolor: 'background.paper',
            border: 1,
            borderColor: 'divider',
            borderRadius: 1
          }}
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 2,
              pl: 2,
              pr: 1,
              py: 1
            }}
          >
            <Typography variant="subtitle1" component="span" color="text.primary">
              {t('MissingKeysCount', { n: keys.length })}
            </Typography>
            <Button
              variant="text"
              color="primary"
              onClick={() => setExpanded((value) => !value)}
              aria-expanded={expanded}
              aria-controls="missing-translation-keys-list"
              endIcon={
                <ExpandMoreIcon
                  sx={{
                    transform: expanded ? 'rotate(180deg)' : 'none',
                    transition: (theme) => theme.transitions.create('transform')
                  }}
                />
              }
            >
              {expanded ? t('HideDetails') : t('ShowDetails')}
            </Button>
          </Box>

          <Collapse in={expanded} unmountOnExit={true}>
            <Box
              id="missing-translation-keys-list"
              component="ul"
              sx={{
                m: 0,
                p: 0,
                listStyle: 'none',
                maxHeight: 320,
                overflowY: 'auto',
                // Native scrollbar follows the theme's mode (dark in admin).
                colorScheme: (theme) => theme.palette.mode,
                borderTop: 1,
                borderColor: 'divider'
              }}
            >
              {keys.map(({ key, locations }) => (
                <Box
                  component="li"
                  key={key}
                  sx={{
                    px: 2,
                    py: 1,
                    '& + &': { borderTop: 1, borderColor: 'divider' }
                  }}
                >
                  <Typography variant="body2" color="text.primary" sx={{ wordBreak: 'break-all' }}>
                    {key}
                  </Typography>
                  {locations.map((location) => (
                    <Typography
                      key={location}
                      variant="caption"
                      component="div"
                      color="text.secondary"
                    >
                      {location}
                    </Typography>
                  ))}
                </Box>
              ))}
            </Box>
          </Collapse>
        </Box>

        <Typography>{t('Hint')}</Typography>
      </Box>
    </ConfirmDialog>
  );
};

MissingTranslationKeysDialog.propTypes = {
  t: PropTypes.func.isRequired,
  open: PropTypes.bool,
  errors: PropTypes.arrayOf(PropTypes.object),
  onClose: PropTypes.func.isRequired,
  onImport: PropTypes.func
};

MissingTranslationKeysDialog.defaultProps = {
  open: false,
  errors: [],
  onImport: undefined
};

export default translate('MissingTranslationKeysDialog')(MissingTranslationKeysDialog);
