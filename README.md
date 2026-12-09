# Semillero CDK TypeScript — Lambda y archivo en S3

Ejercicio práctico de AWS CDK v2 en TypeScript. La aplicación conserva la
función Lambda de Hello World y agrega un bucket privado de Amazon S3 que recibe
automáticamente el archivo `hola-mundo.txt`, cuyo contenido es exactamente
`hola mundo`.

## Recursos que define la aplicación

- **AWS Lambda** `HelloWorldFunction`, que responde `Hello World!` mediante una
  Function URL. Esta parte ya hacía parte del taller anterior.
- **Amazon S3**: un bucket con nombre generado por CloudFormation. Se mantienen
  bloqueados los accesos públicos predeterminados.
- **AWS CDK BucketDeployment**: al desplegar el stack, crea el objeto
  `hola-mundo.txt` en el bucket.
- **CloudFormation outputs**: URL de la Lambda y nombre del bucket para
  identificarlos después del despliegue.

## ¿Cómo se carga el archivo automáticamente?

En `lib/s2026q4d-cdk-jan_sanchez-stack.ts` se crea el bucket con el constructo
`s3.Bucket`. Después, `s3deploy.BucketDeployment` recibe
`s3deploy.Source.data('hola-mundo.txt', 'hola mundo')` como origen y el bucket
como destino.

CDK sintetiza este despliegue como un recurso personalizado respaldado por
Lambda. Durante `cdk deploy`, CDK publica el origen en el bucket de assets de
bootstrap y el recurso personalizado copia el archivo al bucket de la
aplicación. No es necesario subir el archivo manualmente ni crear un archivo
fuente local: el nombre y el contenido se declaran en TypeScript.

El bucket no se hace público. Para leer el objeto se necesitan permisos de AWS
apropiados; el despliegue no habilita acceso anónimo.

## Proceso realizado

### 1. Revisar el acceso a AWS

Antes de desplegar, revisé las credenciales y el acceso de mi usuario IAM.
Necesitaba recuperar el acceso a la consola para revisar allí los cambios, y
restablecí la contraseña de inicio de sesión de la consola.

Es importante distinguir esa contraseña de las credenciales de AWS CLI: la
contraseña de consola y las claves de acceso (o credenciales de SSO) que usa la
CLI son mecanismos distintos. En mi caso, AWS CLI ya estaba configurado, así que
no tuve que volver a configurarlo. No se deben guardar contraseñas, claves ni
tokens en este repositorio.

Se puede comprobar qué identidad usa la CLI con:

```bash
aws sts get-caller-identity
```

### 2. Corregir y comprobar la región

También encontré una diferencia entre la región configurada para AWS CLI y la
región que estaba consultando en la consola. La CLI estaba apuntando a la región
oeste, mientras esperaba encontrar los recursos en la región este. Por eso los
recursos de CloudFormation no aparecían en la vista de consola que estaba
revisando.

Los identificadores completos suelen ser, por ejemplo, `us-west-1` y
`us-east-1` (no solamente `west-1` o `east-1`). Verifiqué la configuración con:

```bash
aws configure get region
```

La región se puede establecer para un perfil de CLI con `aws configure` o
indicarse explícitamente en cada comando. También hay que seleccionar esa misma
región en la consola de AWS: los recursos regionales solo se muestran al
consultar la región donde fueron creados. La región objetivo debe coincidir con
la configuración del stack en `bin/s2026q4d-cdk-jan_sanchez.ts` o con el perfil
de despliegue utilizado.

### 3. Entender la definición en TypeScript

El stack de CDK se escribe como código TypeScript: se importan los módulos de
Lambda y S3, se instancian constructs y sus propiedades expresan el estado
deseado de la infraestructura. CDK convierte esa definición en una plantilla de
CloudFormation. Así se mantienen juntos y versionables el código de la
infraestructura y los recursos que se quieren crear.

El proyecto también conserva la Lambda del ejercicio anterior y su Function
URL. La adición de S3 no reemplaza esa función.

### 4. Instalar dependencias y preparar el entorno

Desde la raíz del repositorio:

```bash
npm install
npm run build
npm test
```

Antes del primer despliegue de CDK en una cuenta y región se debe hacer bootstrap
una sola vez para ese entorno:

```bash
npx cdk bootstrap aws://<ID_DE_CUENTA>/<REGION>
```

Por ejemplo, sustituir `<ID_DE_CUENTA>` y `<REGION>` por los valores correctos,
como `123456789012` y `us-east-1`. El bootstrap crea recursos que CDK necesita
para distribuir assets y realizar despliegues; no es el bucket de la aplicación.

### 5. Revisar y desplegar

La plantilla se puede inspeccionar sin crear recursos:

```bash
npx cdk synth
npx cdk diff
```

Para desplegar en la cuenta y región elegidas:

```bash
npx cdk deploy
```

El CLI muestra los cambios y solicita confirmación cuando corresponde. El
despliegue crea o actualiza recursos reales de AWS y puede generar costos. Hay
que confirmar que la cuenta y región sean las esperadas antes de aprobarlo.

### 6. Verificar el resultado

Al finalizar, el output `HelloWorldBucketName` muestra el nombre asignado al
bucket. En la consola, se debe abrir Amazon S3 en la región del despliegue,
entrar al bucket y verificar que exista `hola-mundo.txt`. También puede
comprobarse con AWS CLI, reemplazando el nombre por el valor del output:

```bash
aws s3 cp s3://<NOMBRE_DEL_BUCKET>/hola-mundo.txt -
```

La salida esperada es:

```text
hola mundo
```

## Comandos útiles

| Comando | Propósito |
| --- | --- |
| `npm run build` | Verifica los tipos y compila el TypeScript. |
| `npm test` | Ejecuta las pruebas del stack. |
| `npx cdk synth` | Genera la plantilla de CloudFormation. |
| `npx cdk diff` | Compara el stack local con el desplegado. |
| `npx cdk deploy` | Despliega el stack en AWS. |
| `npx cdk destroy` | Elimina el stack (revisar primero qué recursos se conservarán). |

## Consideraciones

- No se incluyen credenciales en el código. La CLI toma credenciales de su
  configuración/perfil o del mecanismo de autenticación que se haya preparado.
- El nombre del bucket es generado por CloudFormation para evitar colisiones
  con nombres globalmente únicos de S3.
- Este ejercicio agrega el archivo como parte del despliegue. Si se cambia la
  fuente del despliegue, CDK vuelve a sincronizar los objetos gestionados por
  `BucketDeployment`; no se debe usar ese bucket para archivos ajenos que se
  quiera conservar sin revisar primero las opciones de sincronización.
- El stack existente publica la Function URL de Lambda con autenticación `NONE`,
  tal como estaba configurado antes de agregar S3. Para un uso real se debe
  evaluar cuidadosamente el acceso público.
- El despliegue no se ejecuta automáticamente al compilar. `cdk deploy` es el
  paso explícito que modifica la cuenta de AWS.
