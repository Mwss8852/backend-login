import express from 'express'
import cors from 'cors'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const app = express()
app.use(express.json())
app.use(cors())

// CREATE
app.post('/usuarios', async (req, res) => {
  try {
    const usuario = await prisma.user.create({
      data: {
        email: req.body.email,
        name: req.body.name,
        age: req.body.age
      }
    })

    res.status(201).json(usuario)

  } catch (err) {
    if (err.code === "P2002") {
      return res.status(400).json({ erro: "Email já cadastrado!" })
    }
    return res.status(500).json({ erro: err.message })
  }
})


// READ (com filtros)
app.get('/usuarios', async (req, res) => {
  try {
    const { name, email, age } = req.query

    const users = await prisma.user.findMany({
      where: {
        ...(name && { name: String(name) }),
        ...(email && { email: String(email) }),
        ...(age && { age: String(age) })
      }
    })

    return res.status(200).json(users)

  } catch (err) {
    return res.status(500).json({ erro: err.message })
  }
})


// UPDATE
app.put('/usuarios/:id', async (req, res) => {
  try {
    const { id } = req.params
    const { email, name, age } = req.body

    const usuario = await prisma.user.update({
      where: { id: String(id) },
      data: {
        ...(email && { email }),
        ...(name && { name }),
        ...(age && { age: String(age) })
      }
    })

    return res.json(usuario)

  } catch (error) {
    if (error.code === "P2025") {
      return res.status(404).json({ erro: "Usuário não encontrado" })
    }

    return res.status(500).json({ erro: error.message })
  }
})


// DELETE
app.delete('/usuarios/:id', async (req, res) => {
  try {

    await prisma.user.delete({
      where: { id: String(req.params.id) }
    })

    res.status(200).json({ message: "Usuário deletado com sucesso!" })

  } catch (error) {

    if (error.code === "P2025") {
      return res.status(404).json({ erro: "Usuário não encontrado" })
    }

    res.status(500).json({ erro: error.message })
  }
})

app.listen(3000, () => {
  console.log('Servidor rodando na porta 3000')
})
