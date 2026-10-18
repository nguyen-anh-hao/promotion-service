.DEFAULT_GOAL := help
SHELL := /bin/bash

ifneq (,$(wildcard .env))
include .env
export
endif

NPM ?= npm
IMAGE ?= promotion-service:local

.PHONY: help env install run test lint build check openapi docs docker clean

help: ## Show available targets
	@grep -E '^[a-zA-Z_-]+:.*?## ' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "  %-10s %s\n", $$1, $$2}'

env: ## Create .env from .env.example when missing
	@test -f .env || cp .env.example .env

install: ## Install dependencies from the lockfile
	$(NPM) ci

run: env install ## Run the service in watch mode
	$(NPM) run start:dev

test: ## No test suite configured
	@echo "promotion-service has no test suite configured"

lint: install ## Type-check without emitting
	$(NPM) exec -- tsc --noEmit

build: install ## Compile TypeScript
	$(NPM) run build

check: lint build openapi ## Type-check, build and validate the API contract

openapi: ## Lint the OpenAPI document
	npx --yes @redocly/cli@1 lint openapi.yaml

docs: ## Serve the OpenAPI document on http://localhost:8089
	docker run --rm -p 8089:8080 -e SWAGGER_JSON=/spec/openapi.yaml -v "$(PWD):/spec" swaggerapi/swagger-ui

docker: ## Build the container image
	docker build -t $(IMAGE) .

clean: ## Remove build output and dependencies
	rm -rf dist node_modules
