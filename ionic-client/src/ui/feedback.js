// Toasts and confirmation dialogs shared by every page.
import { toastController, alertController } from '@ionic/core/components';

export async function showToast(message, color = 'success') {
  const toast = await toastController.create({
    message,
    color,
    duration: color === 'danger' ? 3500 : 2000,
    position: 'bottom',
    buttons: [{ text: 'OK', role: 'cancel' }],
  });
  await toast.present();
}

/** Show an ApiError (or any error) as a red toast. 401s are handled globally. */
export function showError(err) {
  if (err?.status === 401) return;
  return showToast(err?.message || 'Something went wrong. Please try again.', 'danger');
}

/** Ask "Delete {itemName}?" — resolves true only if the user taps Delete. */
export async function confirmDelete(itemName) {
  const alert = await alertController.create({
    header: `Delete ${itemName}?`,
    message: 'This removes the item and its photo from the inventory.',
    buttons: [
      { text: 'Cancel', role: 'cancel' },
      { text: 'Delete', role: 'destructive', cssClass: 'alert-delete' },
    ],
  });
  await alert.present();
  const { role } = await alert.onDidDismiss();
  return role === 'destructive';
}
