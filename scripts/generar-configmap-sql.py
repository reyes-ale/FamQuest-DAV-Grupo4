#!/usr/bin/env python3
"""Regenera k8s/03-configmap-sql.yaml a partir de los scripts de db/*.sql.

Uso (desde cualquier carpeta):  python scripts/generar-configmap-sql.py
Ejecutarlo cada vez que cambie algún archivo de db/ y volver a aplicar el ConfigMap.
"""
import glob
import os

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
SALIDA = os.path.join(RAIZ, 'k8s', '03-configmap-sql.yaml')

lineas = [
    '# ConfigMap con los scripts SQL de ../db (se montan en /docker-entrypoint-initdb.d de PostgreSQL).',
    '# GENERADO: si cambia algún archivo de db/, regenerar con: python scripts/generar-configmap-sql.py',
    'apiVersion: v1',
    'kind: ConfigMap',
    'metadata:',
    '  name: db-init-scripts',
    '  namespace: famquest',
    '  labels:',
    '    app.kubernetes.io/part-of: famquest',
    'data:',
]
for ruta in sorted(glob.glob(os.path.join(RAIZ, 'db', '*.sql'))):
    with open(ruta, encoding='utf-8') as f:
        texto = f.read().replace('\r\n', '\n')
    if not texto.endswith('\n'):
        texto += '\n'
    lineas.append(f'  {os.path.basename(ruta)}: |')
    for linea in texto.split('\n')[:-1]:
        lineas.append(('    ' + linea) if linea else '')

with open(SALIDA, 'w', encoding='utf-8', newline='\n') as f:
    f.write('\n'.join(lineas) + '\n')
print('Generado', SALIDA)
