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

api-hashbrow-serve:
  npx nx serve api-hashbrow

api-hashbrow-build:
  npx nx build api-hashbrow

store-api-serve:
  npx nx serve store-api

store-api-build:
  npx nx build store-api

store-api-seed:
  curl --location --request POST 'http://localhost:3001/api/v1/seed'

store-admin-serve:
  npx nx serve store-admin --port 4200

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

ai-edge-browser-serve:
  npx nx serve ai-edge-browser

ai-edge-browser-build:
  npx nx build ai-edge-browser

nestjs-adk-serve:
  npx nx serve nestjs-adk

nestjs-adk-build:
  npx nx build nestjs-adk
