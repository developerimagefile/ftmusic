import { Request, Response, NextFunction } from 'express';

/**
 * 301 Redirects for legacy PHP/ASP URLs and printed-book QR code links.
 */
export function legacyRedirectMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const pathLower = req.path.toLowerCase();

  // Root / Home pages -> /chords
  if (
    pathLower === '/index.php' ||
    pathLower === '/index3.php' ||
    pathLower === '/index.asp'
  ) {
    res.redirect(301, '/chords');
    return;
  }

  // Legacy Chord pages (including QR code TabId syntax like 1t... or 1tl...)
  if (
    pathLower === '/chord.php' ||
    pathLower === '/chord3.php' ||
    pathLower === '/chord.asp' ||
    pathLower === '/chord3.asp'
  ) {
    const params = new URLSearchParams();
    if (req.query.KeyId) params.set('keyId', String(req.query.KeyId));
    if (req.query.Chord3Id) params.set('chordId', String(req.query.Chord3Id));
    if (req.query.ChordId) params.set('chordId', String(req.query.ChordId));
    if (req.query.GPos) params.set('gPos', String(req.query.GPos));
    if (req.query.PPos) params.set('pPos', String(req.query.PPos));
    if (req.query.lrm) params.set('lrm', String(req.query.lrm));

    if (req.query.TabId) {
      const rawTab = String(req.query.TabId);
      if (rawTab.length > 3 && rawTab[1] === 't') {
        if (rawTab[2] === 'l') {
          params.set('lrm', 'L');
        }
        const numericTab = Number(rawTab.slice(3));
        if (!Number.isNaN(numericTab) && numericTab > 0) {
          params.set('tabId', String(numericTab));
        }
      } else {
        params.set('tabId', rawTab);
      }
    }

    const qs = params.toString();
    res.redirect(301, `/chords${qs ? `?${qs}` : ''}`);
    return;
  }

  // Legacy Ukulele page -> /chords with ukulele tab active
  if (pathLower === '/ukulelechord3.php' || pathLower === '/ukulelechord3.asp') {
    const params = new URLSearchParams();
    params.set('instrument', 'ukulele');
    if (req.query.KeyId) params.set('keyId', String(req.query.KeyId));
    if (req.query.Chord3Id) params.set('chordId', String(req.query.Chord3Id));
    if (req.query.TabId) params.set('tabId', String(req.query.TabId));
    if (req.query.lrm) params.set('lrm', String(req.query.lrm));
    res.redirect(301, `/chords?${params.toString()}`);
    return;
  }

  // Legacy Scale page
  if (pathLower === '/scale.php' || pathLower === '/scale.asp') {
    const params = new URLSearchParams();
    if (req.query.KeyId) params.set('keyId', String(req.query.KeyId));
    if (req.query.ScaleId) params.set('scaleId', String(req.query.ScaleId));
    if (req.query.SfId) params.set('sfId', String(req.query.SfId));
    const qs = params.toString();
    res.redirect(301, `/scales${qs ? `?${qs}` : ''}`);
    return;
  }

  // Legacy Examples page
  if (pathLower === '/examples.php' || pathLower === '/examples.asp') {
    const params = new URLSearchParams();
    if (req.query.page || req.query.pageno) {
      params.set('page', String(req.query.page || req.query.pageno));
    }
    const qs = params.toString();
    res.redirect(301, `/examples${qs ? `?${qs}` : ''}`);
    return;
  }

  // Retired auth, account, payment, and resources pages -> /chords
  const retiredPaths = [
    '/loginregister.php',
    '/login.php',
    '/register.php',
    '/register_new.php',
    '/myaccount.php',
    '/forgotpassword.php',
    '/renewaccount.php',
    '/proceedpayment.php',
    '/paymentreceived.php',
    '/resources.php',
    '/termsandconditions.php',
  ];
  if (retiredPaths.includes(pathLower)) {
    res.redirect(301, '/chords');
    return;
  }

  next();
}
