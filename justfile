fmt:
  npx nx format --fix

lint:
  npx nx affected:lint

test:
  npx nx affected:test

ri:
  rm -rf node_modules
  npm install

build:
  npx nx affected:build

store-website-serve:
  npx nx serve store-website --port 4300

store-website-build:
  npx nx build store-website

api-serve:
  npx nx serve api

api-build:
  npx nx build api

api-seed:
  curl --location --request POST 'https://api.escuelajs.co/api/v1/seed/'

store-admin-serve:
  npx nx serve store-admin

store-admin-build:
  npx nx build store-admin

parser-pdf-to-md-serve:
  npx nx serve parser-pdf-to-md

parser-pdf-to-md-build:
  npx nx build parser-pdf-to-md

todo-app-ngrx-serve:
  npx nx serve todo-app-ngrx

todo-app-ngrx-build:
  npx nx build todo-app-ngrx

ag-ui-demo-serve:
  npx nx serve ag-ui-demo

ag-ui-demo-build:
  npx nx build ag-ui-demo

ng-chrome-ai-serve:
  npx nx serve ng-chrome-ai

ng-chrome-ai-build:
  npx nx build ng-chrome-ai

gemma-4-browser-serve:
  npx nx serve gemma-4-browser

gemma-4-browser-build:
  npx nx build gemma-4-browser

nestjs-adk-serve:
  npx nx serve nestjs-adk

nestjs-adk-build:
  npx nx build nestjs-adk
