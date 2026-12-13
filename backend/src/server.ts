
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

const PORT = Number(process.env.PORT) || 3000;

const MYDOC_API_BASE_URL = process.env.MYDOC_API_BASE_URL;
const MYDOC_API_TOKEN = process.env.MYDOC_API_TOKEN;

// Проверяем, что настройки заполнены
if (!MYDOC_API_BASE_URL || !MYDOC_API_TOKEN) {
  throw new Error('Не настроены MYDOC_API_BASE_URL или MYDOC_API_TOKEN в .env');
}

// Проверка работы нашего сервера
app.get('/', (_req, res) => {
  res.json({
    message: 'MyDoc Backend работает!',
  });
});

// Получаем настоящие филиалы из MyDoc
app.get('/api/branches', async (_req, res) => {
  try {
    const response = await fetch(`${MYDOC_API_BASE_URL}/branches`, {
      method: 'GET',
      headers: {
        Authorization: MYDOC_API_TOKEN,
        Accept: 'application/json',
      },
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('Ошибка MyDoc API:', response.status, data);

      return res.status(response.status).json({
        message: 'MyDoc API вернул ошибку',
        status: response.status,
      });
    }

    res.json(data);
  } catch (error) {
    console.error('Ошибка подключения:', error);

    res.status(500).json({
      message: 'Не удалось получить филиалы MyDoc',
    });
  }
});


// Получение врачей для онлайн-записи
app.get('/api/bookingstaff', async (req, res) => {
  try {
    const { branch_id, service_ids } = req.query;

    if (!branch_id) {
      return res.status(400).json({
        IsSuccess: false,
        Error: 'Не указан branch_id',
        Data: null,
      });
    }

    const params = new URLSearchParams({
      branch_id: String(branch_id),
    });

    if (service_ids) {
      params.append('service_ids', String(service_ids));
    }

    const response = await fetch(
      `${MYDOC_API_BASE_URL}/bookingstaff?${params.toString()}`,
      {
        headers: {
          Authorization: MYDOC_API_TOKEN,
        },
      }
    );

    const data = await response.json();
    return res.status(response.status).json(data);
  } catch (error) {
    console.error('Ошибка получения врачей:', error);

    return res.status(500).json({
      IsSuccess: false,
      Error: 'Не удалось получить список врачей',
      Data: null,
    });
  }
});

// Получение свободных слотов
app.get('/api/bookingavailability', async (req, res) => {
  try {
    const { branch_id, service_ids, staff_id, datetime } = req.query;

    if (!branch_id || !service_ids || !staff_id) {
      return res.status(400).json({
        IsSuccess: false,
        Error: 'Необходимо указать branch_id, service_ids и staff_id',
        Data: null,
      });
    }

    const params = new URLSearchParams({
      branch_id: String(branch_id),
      service_ids: String(service_ids),
      staff_id: String(staff_id),
    });

    if (datetime) {
      params.append('datetime', String(datetime));
    }

    const response = await fetch(
      `${MYDOC_API_BASE_URL}/bookingavailability?${params.toString()}`,
      {
        headers: {
          Authorization: MYDOC_API_TOKEN,
        },
      }
    );

    const data = await response.json();
    return res.status(response.status).json(data);
  } catch (error) {
    console.error('Ошибка получения свободных слотов:', error);

    return res.status(500).json({
      IsSuccess: false,
      Error: 'Не удалось получить свободное время',
      Data: null,
    });
  }
});


// Получаем услуги, доступные для онлайн-записи в выбранном филиале
app.get('/api/bookingservices', async (req, res) => {
  try {
    const branchId = req.query.branch_id;

    if (!branchId || typeof branchId !== 'string') {
      return res.status(400).json({
        message: 'Не указан branch_id',
      });
    }

    const response = await fetch(
      `${MYDOC_API_BASE_URL}/bookingservices?branch_id=${encodeURIComponent(branchId)}`,
      {
        method: 'GET',
        headers: {
          Authorization: MYDOC_API_TOKEN,
          Accept: 'application/json',
        },
      }
    );

    const data = await response.json();

    if (!response.ok || !data.IsSuccess) {
      console.error('Ошибка MyDoc bookingservices:', response.status, data);

      return res.status(response.status || 502).json({
        message: data.Error || 'Не удалось получить услуги',
      });
    }

    res.json(data);
  } catch (error) {
    console.error('Ошибка получения услуг:', error);

    res.status(500).json({
      message: 'Ошибка подключения к MyDoc',
    });
  }
});

// Получение списка стран
app.get('/api/countries', async (_req, res) => {
  try {
    const response = await fetch(`${MYDOC_API_BASE_URL}/countries`, {
      headers: {
        Authorization: MYDOC_API_TOKEN,
        Accept: 'application/json',
      },
    });

    const data = await response.json();
    return res.status(response.status).json(data);
  } catch (error) {
    console.error('Ошибка получения стран:', error);

    return res.status(500).json({
      IsSuccess: false,
      Error: 'Не удалось получить список стран',
      Data: null,
    });
  }
});

// Получение источников пациентов
app.get('/api/patientsources', async (_req, res) => {
  try {
    const response = await fetch(`${MYDOC_API_BASE_URL}/patientsources`, {
      headers: {
        Authorization: MYDOC_API_TOKEN,
        Accept: 'application/json',
      },
    });

    const data = await response.json();
    return res.status(response.status).json(data);
  } catch (error) {
    console.error('Ошибка получения источников пациентов:', error);

    return res.status(500).json({
      IsSuccess: false,
      Error: 'Не удалось получить источники пациентов',
      Data: null,
    });
  }
});


// Создание записи в MyDoc
app.post('/api/appointments', async (req, res) => {
  try {
    console.log('Данные для создания записи:', req.body);
    const response = await fetch(`${MYDOC_API_BASE_URL}/appointments`, {
      method: 'POST',
      headers: {
        Authorization: MYDOC_API_TOKEN,
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(req.body),
    });

    const data = await response.json();

    return res.status(response.status).json(data);
  } catch (error) {
    console.error('Ошибка создания записи:', error);

    return res.status(500).json({
      IsSuccess: false,
      Error: 'Не удалось создать запись',
      Data: null,
    });
  }
});


// Перенос существующей записи
app.patch('/api/appointments/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const response = await fetch(`${MYDOC_API_BASE_URL}/appointments/${id}`, {
      method: 'PATCH',
      headers: {
        Authorization: MYDOC_API_TOKEN,
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(req.body),
    });

    const data = await response.json();

    return res.status(response.status).json(data);
  } catch (error) {
    console.error('Ошибка переноса записи:', error);

    return res.status(500).json({
      IsSuccess: false,
      Error: 'Не удалось перенести запись',
      Data: null,
    });
  }
});

// Отмена существующей записи
app.delete('/api/appointments/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const query = new URLSearchParams();

    if (req.query.branch_id) {
      query.set('branch_id', String(req.query.branch_id));
    }

    if (req.query.calling_res) {
      query.set('calling_res', String(req.query.calling_res));
    }

    if (req.query.comment) {
      query.set('comment', String(req.query.comment));
    }

    const queryString = query.toString();
    const url = `${MYDOC_API_BASE_URL}/appointments/${id}${queryString ? `?${queryString}` : ''}`;

    const response = await fetch(url, {
      method: 'DELETE',
      headers: {
        Authorization: MYDOC_API_TOKEN,
        Accept: 'application/json',
      },
    });

    const data = await response.json();

    return res.status(response.status).json(data);
  } catch (error) {
    console.error('Ошибка отмены записи:', error);

    return res.status(500).json({
      IsSuccess: false,
      Error: 'Не удалось отменить запись',
      Data: null,
    });
  }
});


// Получение информации об услугах из MyDoc
app.get('/api/services', async (req, res) => {
  try {
    const allowedParams = [
      'id', 'cat_id', 'branch_id', 'name',
      'status', 'page', 'limit',
    ];

    const params = new URLSearchParams();

    for (const key of allowedParams) {
      const value = req.query[key];

      if (typeof value === 'string') {
        params.append(key, value);
      }
    }

    const response = await fetch(
      `${MYDOC_API_BASE_URL}/services?${params.toString()}`,
      {
        headers: {
          Authorization: MYDOC_API_TOKEN,
          Accept: 'application/json',
        },
      }
    );

    const data = await response.json();
    return res.status(response.status).json(data);
  } catch (error) {
    console.error('Ошибка получения услуг:', error);

    return res.status(500).json({
      IsSuccess: false,
      Error: 'Не удалось получить информацию об услугах',
      Data: null,
    });
  }
});

// Получение записей пациента из MyDoc
app.get('/api/journal', async (req, res) => {
  try {
    const allowedParams = [
      'id', 'patient_id', 'branch_id', 'master_id',
      'reg_from', 'status', 'rec_status', 'day',
      'dateadd', 'calling_res', 'comment',
      'last_update_time', 'updated_after',
      'cursor', 'limit',
    ];

    const params = new URLSearchParams();

    for (const key of allowedParams) {
      const value = req.query[key];

      if (typeof value === 'string') {
        params.append(key, value);
      }
    }

    const response = await fetch(
      `${MYDOC_API_BASE_URL}/journal?${params.toString()}`,
      {
        headers: {
          Authorization: MYDOC_API_TOKEN,
          Accept: 'application/json',
        },
      }
    );

    const data = await response.json();
    return res.status(response.status).json(data);
  } catch (error) {
    console.error('Ошибка получения записей:', error);

    return res.status(500).json({
      IsSuccess: false,
      Error: 'Не удалось получить записи пациента',
      Data: null,
    });
  }
});


// Получение информации о пациентах
app.get('/api/patients', async (req, res) => {
  try {
    const allowedParams = [
      'id',
      'branch_id',
      'fio',
      'phone',
      'iin',
      'last_update_time',
      'cursor',
      'limit',
    ];

    const params = new URLSearchParams();

    for (const key of allowedParams) {
      const value = req.query[key];

      if (typeof value === 'string') {
        params.append(key, value);
      }
    }

    const response = await fetch(
      `${MYDOC_API_BASE_URL}/patients?${params.toString()}`,
      {
        headers: {
          Authorization: MYDOC_API_TOKEN,
          Accept: 'application/json',
        },
      }
    );

    const data = await response.json();
    return res.status(response.status).json(data);
  } catch (error) {
    console.error('Ошибка получения пациента:', error);

    return res.status(500).json({
      IsSuccess: false,
      Error: 'Не удалось получить информацию о пациенте',
      Data: null,
    });
  }
});


// Получение медицинских осмотров пациента
app.get('/api/patient-seeing', async (req, res) => {
  try {
    const allowedParams = [
      'id',
      'patient_id',
      'user_id',
      'branch_id',
      'status',
      'create_date',
      'last_update_time',
      'cursor',
      'limit',
    ];

    const params = new URLSearchParams();

    for (const key of allowedParams) {
      const value = req.query[key];

      if (typeof value === 'string') {
        params.append(key, value);
      }
    }

    const response = await fetch(
      `${MYDOC_API_BASE_URL}/patient-seeing?${params.toString()}`,
      {
        headers: {
          Authorization: MYDOC_API_TOKEN,
          Accept: 'application/json',
        },
      }
    );

    const data = await response.json();
    return res.status(response.status).json(data);
  } catch (error) {
    console.error('Ошибка получения осмотров:', error);

    return res.status(500).json({
      IsSuccess: false,
      Error: 'Не удалось получить медицинские осмотры',
      Data: null,
    });
  }
});


// Запускаем сервер
app.listen(PORT, '0.0.0.0', () => {
  console.log(`MyDoc Backend запущен на порту ${PORT}`);
});