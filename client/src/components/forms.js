export function validEmail(email) {
  const value = email.trim().toLowerCase();
  const [local, domain, extra] = value.split('@');
  const localPart = /^[a-z0-9.!#$%&'*+/=?^_\x60{|}~-]+$/;
  const domainLabel = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;
  const labels = domain?.split('.') ?? [];
  return extra === undefined && value.length <= 254 && local.length <= 64
    && localPart.test(local) && !local.startsWith('.') && !local.endsWith('.') && !local.includes('..')
    && labels.length >= 2 && labels.every((label) => domainLabel.test(label));
}

export function validPassword(password) {
  const length = [...password].length;
  return length >= 8 && length <= 16 && /\p{Lu}/u.test(password) && /[\p{P}\p{S}]/u.test(password);
}

export const passwordHint = 'Use 8–16 characters, including an uppercase letter and a special character.';

export function profileError({ name, email, address }) {
  if ([...name].length < 20 || [...name].length > 60 || name.includes('\0')) {
    return 'Name must be 20–60 characters.';
  }
  if (!validEmail(email)) return 'Enter a valid email address.';
  if (!address || [...address].length > 400 || address.includes('\0')) {
    return 'Enter an address of at most 400 characters.';
  }
  return '';
}

export const roles = {
  admin: 'Administrator',
  user: 'Normal User',
  owner: 'Store Owner',
};

export function formatRating(rating) {
  return rating == null ? 'No ratings yet' : rating.toFixed(2) + ' / 5';
}
