import { expect } from '@playwright/test'
import { Entao, Quando } from '../fixtures/contexto.js'

Quando('abre o projeto {string}', async ({ portfolio }, projeto: string) => {
  await portfolio.projetos.abrirProjeto(projeto)
})

Quando('abre o aspecto {string}', async ({ portfolio }, aspecto: string) => {
  await portfolio.projetos.abrirAspecto(aspecto)
})

Entao('o painel do projeto {string} menciona {string}', async ({ portfolio }, projeto: string, trecho: string) => {
  await expect(portfolio.projetos.painelDoProjeto(projeto)).toContainText(trecho)
})

Entao('o painel do projeto {string} tem o link {string} para {string}', async ({ portfolio }, projeto: string, link: string, destino: string) => {
  await expect(portfolio.projetos.painelDoProjeto(projeto).getByRole('link', { name: link })).toHaveAttribute('href', destino)
})

Entao('o aspecto {string} menciona {string}', async ({ portfolio }, aspecto: string, trecho: string) => {
  await expect(portfolio.projetos.textoDoAspecto(aspecto)).toContainText(trecho)
})

Entao('o link {string} do cabeçalho aponta para {string}', async ({ page }, nome: string, destino: string) => {
  await expect(page.getByRole('banner').getByRole('link', { name: nome })).toHaveAttribute('href', destino)
})

Entao('o link {string} aponta para {string}', async ({ page }, nome: string, destino: string) => {
  await expect(page.getByRole('link', { name: nome })).toHaveAttribute('href', destino)
})
