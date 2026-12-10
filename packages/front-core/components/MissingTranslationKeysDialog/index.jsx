import React from 'react';
import PropTypes from 'prop-types';
import { translate } from 'react-translate';
import {
  Box,
  Button,
  Collapse,
  FormControlLabel,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography
} from '@mui/material';
import { lighten } from '@mui/material/styles';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ConfirmDialog from 'components/ConfirmDialog';

// The card's fill: a touch lighter than palette.background.paper (the text-field surface),
// still darker than the dialog. Opaque, because the sticky table header reuses it and a
// translucent fill would let scrolled rows show through.
const CARD_LIGHTEN = 0.04;

// Left inset shared by the "Missing N translation keys" row and the Key column, so the
// summary text and the keys start on one line (spacing units).
const CARD_INSET = 3;
const cardSurface = (theme) => lighten(theme.palette.background.paper, CARD_LIGHTEN);

// Lets a long key wrap only after an underscore: <wbr> adds a break opportunity without
// changing the text, so copying the key still gives the exact string.
const breakAtUnderscores = (key) =>
  key.split('_').map((part, index, parts) => (
    <React.Fragment key={index}>
      {part}
      {index < parts.length - 1 ? (
        <>
          _<wbr />
        </>
      ) : null}
    </React.Fragment>
  ));

// BL-566: import errors of type 'localization-key'.
// Process:          { type, key, workflowId, elementId, elementName }
// Custom interface: { type, key, route, name }
// One group per key; a key used by several elements lists every place it's used.
export const groupByKey = (errors = []) => {
  const groups = new Map();
  errors.forEach(({ key, elementId, elementName, route, name }) => {
    if (!groups.has(key)) groups.set(key, []);
    const location = { id: elementId || route || '', name: elementName || name || '' };
    if (location.id || location.name) groups.get(key).push(location);
  });
  return Array.from(groups, ([key, locations]) => ({
    key,
    // A key with no known location still gets one (empty) row.
    locations: locations.length ? locations : [{ id: '', name: '' }]
  }));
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
          // MUI pulls the label 11px left to cancel the Switch's own padding; undoing that puts
          // the switch track in line with the content's inset.
          sx={{ ml: 0 }}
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
            bgcolor: cardSurface,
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
              pl: CARD_INSET,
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
              sx={{
                maxHeight: 320,
                overflowY: 'auto',
                // Native scrollbar follows the theme's mode (dark in admin).
                colorScheme: (theme) => theme.palette.mode,
                borderTop: 1,
                borderColor: 'divider'
              }}
            >
              <Table
                stickyHeader={true}
                sx={{
                  // Sticky header cells default to background.default; match the card instead.
                  '& .MuiTableCell-stickyHeader': { bgcolor: cardSurface },
                  // The card's own border closes the table, so its last row drops its line.
                  '& .last-group > .MuiTableCell-root': { borderBottom: 0 }
                }}
              >
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ pl: CARD_INSET }}>{t('KeyColumn')}</TableCell>
                    <TableCell>{t('ElementColumn')}</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {keys.map(({ key, locations }, groupIndex) => {
                    const lastGroup = groupIndex === keys.length - 1;
                    return locations.map((location, index) => (
                      <TableRow
                        key={`${key}-${location.id}-${index}`}
                        className={
                          lastGroup && index === locations.length - 1 ? 'last-group' : undefined
                        }
                      >
                        {index === 0 ? (
                          <TableCell
                            rowSpan={locations.length}
                            sx={{
                              verticalAlign: 'top',
                              pl: CARD_INSET,
                              // Breaks only at underscores (see breakAtUnderscores); a single segment
                              // too long for the column still wraps rather than overflowing.
                              overflowWrap: 'break-word',
                              // Admin's theme token; cabinet's theme has none, so plain monospace.
                              fontFamily: (theme) =>
                                theme.typography.fontFamilyMonospace || 'monospace',
                              ...(lastGroup ? { borderBottom: 0 } : {})
                            }}
                          >
                            {breakAtUnderscores(key)}
                          </TableCell>
                        ) : null}
                        <TableCell>
                          {/* Readable name first; the element ID (or route) muted underneath. */}
                          {location.name ? <div>{location.name}</div> : null}
                          {location.id ? (
                            <Typography variant="caption" component="div" color="text.secondary">
                              {location.id}
                            </Typography>
                          ) : null}
                        </TableCell>
                      </TableRow>
                    ));
                  })}
                </TableBody>
              </Table>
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
