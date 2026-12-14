# Números a palabras en español (para la locución). Respeta género: 612 citas -> "seiscientas doce".
import re

U = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce', 'trece', 'catorce',
     'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve', 'veinte', 'veintiuno', 'veintidós', 'veintitrés', 'veinticuatro',
     'veinticinco', 'veintiséis', 'veintisiete', 'veintiocho', 'veintinueve']
D = {3: 'treinta', 4: 'cuarenta', 5: 'cincuenta', 6: 'sesenta', 7: 'setenta', 8: 'ochenta', 9: 'noventa'}
C = {1: 'ciento', 2: 'doscientos', 3: 'trescientos', 4: 'cuatrocientos', 5: 'quinientos', 6: 'seiscientos', 7: 'setecientos', 8: 'ochocientos', 9: 'novecientos'}

def _cien(n, fem):
    if n == 100: return 'cien'
    c, r = divmod(n, 100); out = []
    if c: w = C[c]; out.append(w[:-2] + 'as' if fem and c > 1 else w)
    if r:
        if r < 30: w = U[r]
        else:
            d, u = divmod(r, 10); w = D[d] + (' y ' + U[u] if u else '')
        if fem and w.endswith('uno'): w = w[:-3] + 'una'
        out.append(w)
    return ' '.join(out)

def entero(n, fem=False, apocope=True):
    """apocope: 'un'/'veintiún' delante de sustantivo masculino"""
    n = int(n)
    if n == 0: return 'cero'
    partes = []
    mill, resto = divmod(n, 1_000_000); miles, cien = divmod(resto, 1000)
    if mill: partes.append('un millón' if mill == 1 else entero(mill, False) + ' millones')
    if miles: partes.append('mil' if miles == 1 else _cien(miles, fem).replace('veintiuno', 'veintiún').removesuffix(' uno') + (' un' if _cien(miles, fem).endswith(' uno') else '') + ' mil')
    if cien: partes.append(_cien(cien, fem))
    s = ' '.join(partes)
    if apocope and not fem:
        s = re.sub(r'veintiuno$', 'veintiún', s); s = re.sub(r'(^| )uno$', r'\1un', s)
    return s

def decimal(x, fem=False):
    e, d = f'{x:.1f}'.split('.')
    s = entero(int(e), fem, apocope=False)
    return s + (' punto ' + U[int(d)] if d != '0' else '')

def cifra(m):
    """m: métrica de datos.json -> la cifra dicha en palabras según su formato"""
    v, f, fem = float(m['valor']), m.get('formato', 'n'), m.get('genero') == 'f'
    if f == 'x': return decimal(v)
    if f == 'M': s = decimal(v); return (s.replace('uno punto', 'un punto') if s.startswith('uno') else s) + (' millón' if v == 1 else ' millones')
    if f == '$M': s = decimal(v); return (s.replace('uno punto', 'un punto') if s.startswith('uno') else s) + (' millón de pesos' if v == 1 else ' millones de pesos')
    if f == '$': return entero(v, False) + ' pesos'
    if f == '%': return (entero(v, False, apocope=False) if v == int(v) else decimal(v)) + ' por ciento'
    return entero(v, fem)

def anios(texto):
    """reemplaza años (4 dígitos) y números sueltos por palabras"""
    return re.sub(r'\b\d+\b', lambda k: entero(int(k.group()), apocope=False), texto)

if __name__ == '__main__':
    for n, fem in [(4812, True), (612, True), (388, True), (74, False), (21, False), (21000, True), (1, False), (2026, False), (100, False), (101, True)]:
        print(n, fem, '->', entero(n, fem))
    print(cifra({'valor': 6.8, 'formato': 'x'}), '|', cifra({'valor': 1.9, 'formato': 'M'}), '|', cifra({'valor': 182, 'formato': '$'}), '|', cifra({'valor': 12, 'formato': '%'}))
