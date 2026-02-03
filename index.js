require('dotenv').config();
const fastify = require('fastify')({ logger: true });

fastify.register(require('@fastify/cors'),{
  origin:  process.env.FRONTEND_ORIGIN
})

fastify.register(require('@fastify/mysql'), {
  promise: true,
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME
});

fastify.get('/', async (request, reply) => {
  try {
    return {message:"server is running!" };
  } catch (error) {
    reply.code(500).send({ error: error.message });
  }
});


fastify.get('/databases', async (request, reply) => {
  try {
    const [rows] = await fastify.mysql.query('SHOW DATABASES');
    return { databases: rows };
  } catch (error) {
    reply.code(500).send({ error: error.message });
  }
});

fastify.get('/users', async (request, reply) => {
  try {
    const [rows] = await fastify.mysql.query('SELECT * FROM users');
    
    return { users: rows };
  } catch (error) {
    reply.code(500).send({ error: error.message });
  }
});

fastify.post('/add-users', async (request, reply) => {
  try {
    const { name, email } = request.body;

    if (!name || !email) {
      return reply.code(400).send({ 
        error: 'Name and email are required' 
      });
    }

    const [result] = await fastify.mysql.query(
      'INSERT INTO users (name, email) VALUES (?, ?)',
      [name, email]
    );

    return reply.code(201).send({ 
      success: true,
      message: 'User created successfully',
      userId: result.insertId
    });
  } catch (error) {
    fastify.log.error(error);
    
    if (error.code === 'ER_DUP_ENTRY') {
      return reply.code(409).send({ 
        error: 'Email already exists' 
      });
    }
    
    return reply.code(500).send({ 
      error: error.message 
    });
  }
});


fastify.listen({
  port: process.env.PORT,
  host: process.env.HOST
}, (err) => {
  if (err) {
    fastify.log.error(err);
    process.exit(1);
  }
});

