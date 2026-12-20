// Registers only the Ionic components BrewBin uses (bundled, no CDN).
import { initialize } from '@ionic/core/components';
import { addIcons } from 'ionicons';
import {
  add, addCircleOutline, alertCircleOutline, calendarOutline, cameraOutline,
  closeCircle, createOutline, cubeOutline, leaf, logOutOutline, pricetagOutline,
  searchOutline, trashOutline, cafeOutline, layersOutline, keyOutline, personAddOutline,
} from 'ionicons/icons';

import { defineCustomElement as app } from '@ionic/core/components/ion-app.js';
import { defineCustomElement as router } from '@ionic/core/components/ion-router.js';
import { defineCustomElement as route } from '@ionic/core/components/ion-route.js';
import { defineCustomElement as routeRedirect } from '@ionic/core/components/ion-route-redirect.js';
import { defineCustomElement as routerOutlet } from '@ionic/core/components/ion-router-outlet.js';
import { defineCustomElement as header } from '@ionic/core/components/ion-header.js';
import { defineCustomElement as toolbar } from '@ionic/core/components/ion-toolbar.js';
import { defineCustomElement as title } from '@ionic/core/components/ion-title.js';
import { defineCustomElement as buttons } from '@ionic/core/components/ion-buttons.js';
import { defineCustomElement as button } from '@ionic/core/components/ion-button.js';
import { defineCustomElement as backButton } from '@ionic/core/components/ion-back-button.js';
import { defineCustomElement as content } from '@ionic/core/components/ion-content.js';
import { defineCustomElement as footer } from '@ionic/core/components/ion-footer.js';
import { defineCustomElement as input } from '@ionic/core/components/ion-input.js';
import { defineCustomElement as inputPasswordToggle } from '@ionic/core/components/ion-input-password-toggle.js';
import { defineCustomElement as item } from '@ionic/core/components/ion-item.js';
import { defineCustomElement as label } from '@ionic/core/components/ion-label.js';
import { defineCustomElement as list } from '@ionic/core/components/ion-list.js';
import { defineCustomElement as note } from '@ionic/core/components/ion-note.js';
import { defineCustomElement as text } from '@ionic/core/components/ion-text.js';
import { defineCustomElement as searchbar } from '@ionic/core/components/ion-searchbar.js';
import { defineCustomElement as card } from '@ionic/core/components/ion-card.js';
import { defineCustomElement as cardContent } from '@ionic/core/components/ion-card-content.js';
import { defineCustomElement as badge } from '@ionic/core/components/ion-badge.js';
import { defineCustomElement as chip } from '@ionic/core/components/ion-chip.js';
import { defineCustomElement as icon } from '@ionic/core/components/ion-icon.js';
import { defineCustomElement as fab } from '@ionic/core/components/ion-fab.js';
import { defineCustomElement as fabButton } from '@ionic/core/components/ion-fab-button.js';
import { defineCustomElement as refresher } from '@ionic/core/components/ion-refresher.js';
import { defineCustomElement as refresherContent } from '@ionic/core/components/ion-refresher-content.js';
import { defineCustomElement as skeletonText } from '@ionic/core/components/ion-skeleton-text.js';
import { defineCustomElement as spinner } from '@ionic/core/components/ion-spinner.js';
import { defineCustomElement as toast } from '@ionic/core/components/ion-toast.js';
import { defineCustomElement as alert } from '@ionic/core/components/ion-alert.js';
import { defineCustomElement as modal } from '@ionic/core/components/ion-modal.js';
import { defineCustomElement as datetime } from '@ionic/core/components/ion-datetime.js';
import { defineCustomElement as datetimeButton } from '@ionic/core/components/ion-datetime-button.js';
import { defineCustomElement as select } from '@ionic/core/components/ion-select.js';
import { defineCustomElement as selectOption } from '@ionic/core/components/ion-select-option.js';

export function setupIonic() {
  initialize({ mode: 'md' });
  addIcons({
    add, 'add-circle-outline': addCircleOutline, 'alert-circle-outline': alertCircleOutline,
    'calendar-outline': calendarOutline, 'camera-outline': cameraOutline, 'close-circle': closeCircle,
    'create-outline': createOutline, 'cube-outline': cubeOutline, leaf, 'log-out-outline': logOutOutline,
    'pricetag-outline': pricetagOutline, 'search-outline': searchOutline, 'trash-outline': trashOutline,
    'cafe-outline': cafeOutline, 'layers-outline': layersOutline,
    'key-outline': keyOutline, 'person-add-outline': personAddOutline,
  });
  [
    app, route, routeRedirect, routerOutlet, header, toolbar, title, buttons, button,
    backButton, content, footer, input, inputPasswordToggle, item, label, list, note, text,
    searchbar, card, cardContent, badge, chip, icon, fab, fabButton, refresher, refresherContent,
    skeletonText, spinner, toast, alert, modal, datetime, datetimeButton, select, selectOption,
    // Router last: its first navigation needs the outlet and routes already registered.
    router,
  ].forEach((define) => define());
}
