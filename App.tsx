
import React, { useEffect, useState } from 'react';
import {
  Alert,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

type Role = 'patient' | 'doctor';
type Language = 'ru' | 'kz';
type Screen =
  | 'welcome'
  | 'login'
  | 'dashboard'
  | 'branches'
  | 'services'
  | 'doctors'
  | 'schedule'
  | 'confirm'
  | 'myAppointments'
  | 'medicalCard'
  | 'history'
  | 'doctorSchedule' 
  | 'doctorPatients' 
  | 'doctorProtocol' ;

type Branch = {
  id: number;
  name: string;
  short_name: string;
  director: string;
};

type ServiceCategory = {
  id: number;
  name: string;
  branch_id: number;
};

type MedicalService = {
  id: number;
  cat_id: number;
  branch_id: number;
  name: string;
  cost: number;
  minCost: number;
  maxCost: number;
  duration: number;
  isonline: number;
  status: number;
  slots_count: number;
  max_window: number;
  first_date: string;
};

type BookingStaff = {
  id: number;
  fullname: string;
  position: string;
  photo: string | null;
  reviews_count: number;
  rating: number | null;
  duration: number;
  cost: number;
  sort: number | null;
};

type AvailableSlot = {
  from: number;
  to: number;
  from_time: string;
  to_time: string;
};

type Availability = {
  date: string;
  date_ts: number;
  master_id: number;
  service_ids: number[];
  min_duration: number;
  slots: AvailableSlot[];
  available_dates: string[];
};


type MyAppointment = {
  id: number;
  patient_id: number;
  day: number;
  timefrom: number;
  timeto: number;
  master_id: number;
  status: number;
  rec_status: number;
  branch_id: number;
  details: {
    service_id: number;
    duration: number;
    cost: number;
  }[];
};

type HistoryAppointment = {
  id: number;
  day: number;
  timefrom: number;
  timeto: number;
  status: number;
  rec_status: number;
  details: {
    detail_id: number;
    service_id: number;
    cost: number;
    qty: number;
    duration: number;
    detail_status: number;
  }[];
};
type DoctorAppointment = {
  id: number;
  patient_id: number;
  day: number;
  timefrom: number;
  timeto: number;
  master_id: number;
  status: number;
  rec_status: number;
  branch_id: number;
  details: {
    detail_id: number;
    service_id: number;
    cost: number;
    qty: number;
    duration: number;
  }[];
};

type Patient = {
  id: number;
  branch_id: number;
  fio: string;
  is_teen: number;
  description: string;
  dob: string;
  sex: number;
  phone: string;
  resident: number;
  passport: string;
  address: string;
  flat_num: string;
  online_access: number;
  send_notice: number;
};

const API_BASE_URL = 'http://10.122.173.73:3000';

const translations = {
  ru: {
    welcome: 'Ваше здоровье — под контролем',
    subtitle: 'Медицина становится ближе',
    patient: 'Я пациент',
    doctor: 'Я врач',
    login: 'Вход в MyDoc',
    phone: 'Номер телефона',
    password: 'Пароль',
    signIn: 'Войти',
    back: 'Назад',
    helloPatient: 'Добро пожаловать!',
    helloDoctor: 'Здравствуйте, доктор!',
    patientSubtitle: 'Всё о вашем здоровье — в одном месте.',
    doctorSubtitle: 'Ваш рабочий кабинет и расписание.',
    appointment: 'Записаться на приём',
    myAppointments: 'Мои записи',
    medicalCard: 'Медицинская карта',
    results: 'Анализы и результаты',
    schedule: 'Моё расписание',
    patients: 'Мои пациенты',
    protocols: 'Протоколы приёма',
    documents: 'Документы',
    today: 'Сегодня',
    upcoming: 'Ближайшая запись',
    noAppointments: 'Пока нет ближайших записей',
    demo: 'Демонстрационный раздел',
    demoMessage: 'Этот раздел будет подключён на следующем этапе разработки.',
    logout: 'Выйти из аккаунта',
    rolePatient: 'Пациент',
    roleDoctor: 'Врач',
    loginDemo: 'Демонстрационный вход выполнен.',
    fillFields: 'Заполните номер телефона и пароль.',
    quickActions: 'Быстрый доступ',
    workspace: 'Рабочее пространство',
    clinic: 'Медицинские услуги',
    profile: 'Профиль',
  },
  kz: {
    welcome: 'Денсаулығыңыз — бақылауда',
    subtitle: 'Медицина енді жақынырақ',
    patient: 'Мен пациентпін',
    doctor: 'Мен дәрігермін',
    login: 'MyDoc жүйесіне кіру',
    phone: 'Телефон нөмірі',
    password: 'Құпиясөз',
    signIn: 'Кіру',
    back: 'Артқа',
    helloPatient: 'Қош келдіңіз!',
    helloDoctor: 'Сәлеметсіз бе, дәрігер!',
    patientSubtitle: 'Денсаулығыңыз туралы ақпарат бір жерде.',
    doctorSubtitle: 'Жұмыс кабинеті мен қабылдау кестесі.',
    appointment: 'Қабылдауға жазылу',
    myAppointments: 'Менің жазбаларым',
    medicalCard: 'Медициналық карта',
    results: 'Талдаулар мен нәтижелер',
    schedule: 'Менің кестем',
    patients: 'Менің пациенттерім',
    protocols: 'Қабылдау хаттамалары',
    documents: 'Құжаттар',
    today: 'Бүгін',
    upcoming: 'Жақын қабылдау',
    noAppointments: 'Әзірге жақын қабылдау жоқ',
    demo: 'Демонстрациялық бөлім',
    demoMessage: 'Бұл бөлім әзірлеудің келесі кезеңінде қосылады.',
    logout: 'Аккаунттан шығу',
    rolePatient: 'Пациент',
    roleDoctor: 'Дәрігер',
    loginDemo: 'Демонстрациялық кіру орындалды.',
    fillFields: 'Телефон нөмірі мен құпиясөзді толтырыңыз.',
    quickActions: 'Жылдам қол жеткізу',
    workspace: 'Жұмыс кеңістігі',
    clinic: 'Медициналық қызметтер',
    profile: 'Профиль',
  },
};

type ActionCardProps = {
  icon: string;
  title: string;
  onPress: () => void;
};

function ActionCard({ icon, title, onPress }: ActionCardProps) {
  return (
    <TouchableOpacity style={styles.actionCard} onPress={onPress}>
      <View style={styles.actionIcon}>
        <Text style={styles.actionIconText}>{icon}</Text>
      </View>
      <Text style={styles.actionTitle}>{title}</Text>
      <Text style={styles.actionArrow}>↗</Text>
    </TouchableOpacity>
  );
}

const formatDoctorDate = (timestamp: number) => {
  const date = new Date(timestamp * 1000);

  return date.toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
};

const formatDoctorTime = (seconds: number) => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);

  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
};

export default function App() {
  const [language, setLanguage] = useState<Language>('ru');
  const [screen, setScreen] = useState<Screen>('welcome');
  const [role, setRole] = useState<Role>('patient');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loadingBranches, setLoadingBranches] = useState(false);
  const [branchesError, setBranchesError] = useState('');
  const [selectedBranch, setSelectedBranch] = useState<Branch | null>(null);

  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [services, setServices] = useState<MedicalService[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);

  const [loadingServices, setLoadingServices] = useState(false);
  const [servicesError, setServicesError] = useState('');
  const [doctors, setDoctors] = useState<BookingStaff[]>([]);
  const [selectedService, setSelectedService] = useState<MedicalService | null>(null);
  const [loadingDoctors, setLoadingDoctors] = useState(false);
  const [doctorsError, setDoctorsError] = useState('');

  const [selectedDoctor, setSelectedDoctor] = useState<BookingStaff | null>(null);

  const [availability, setAvailability] = useState<Availability | null>(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [loadingAvailability, setLoadingAvailability] = useState(false);
  const [availabilityError, setAvailabilityError] = useState('');
  const [selectedSlot, setSelectedSlot] = useState<AvailableSlot | null>(null);
  const [selectedTime, setSelectedTime] = useState('');
  const [myAppointments, setMyAppointments] = useState<MyAppointment[]>([]);
  const [history, setHistory] = useState<HistoryAppointment[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [doctorAppointments, setDoctorAppointments] = useState<DoctorAppointment[]>([]);
  const [loadingDoctorAppointments, setLoadingDoctorAppointments] = useState(false);
  const [doctorAppointmentsError, setDoctorAppointmentsError] = useState('');
  const [historyError, setHistoryError] = useState('');
  const [patient, setPatient] = useState<Patient | null>(null);
  const [loadingPatient, setLoadingPatient] = useState(false);
  const [patientError, setPatientError] = useState('');
  const [loadingAppointments, setLoadingAppointments] = useState(false);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [editingAppointmentId, setEditingAppointmentId] = useState<number | null>(null);
  const [protocolPatientId, setProtocolPatientId] = useState('');
  const [protocolComplaints, setProtocolComplaints] = useState('');
  const [protocolConclusion, setProtocolConclusion] = useState('');
  const [protocolRecommendations, setProtocolRecommendations] = useState('');

  const [savedProtocols, setSavedProtocols] = useState<
    {
      id: number;
      patientId: string;
      date: string;
      complaints: string;
      conclusion: string;
      recommendations: string;
    }[]
  >([]);

  const t = translations[language];

  const chooseRole = (selectedRole: Role) => {
    setRole(selectedRole);
    setScreen('login');
  };

  const login = () => {
    if (!phone.trim() || !password.trim()) {
      Alert.alert(t.login, t.fillFields);
      return;
    }

    setScreen('dashboard');
  };

  const openDemoSection = (section: string) => {
    Alert.alert(section, t.demoMessage);
  };

  
  const loadMyAppointments = async () => {
    setLoadingAppointments(true);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/journal?patient_id=169123&rec_status=1&limit=50`
      );

      const result = await response.json();

      if (!response.ok || !result.IsSuccess || !Array.isArray(result.Data)) {
        throw new Error(result.Error || 'Не удалось загрузить записи');
      }

      setMyAppointments(result.Data);
    } catch (error) {
      console.error('Ошибка загрузки записей:', error);
      Alert.alert('Ошибка', 'Не удалось загрузить записи из MyDoc.');
    } finally {
      setLoadingAppointments(false);
    }
  };

  const loadHistory = async () => {
    setLoadingHistory(true);
    setHistoryError('');

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/journal?patient_id=169123&limit=50`
      );
      const result = await response.json();

      if (!response.ok || !result.IsSuccess || !Array.isArray(result.Data)) {
        throw new Error(result.Error || 'Не удалось загрузить историю');
      }

      setHistory(result.Data);
    } catch (error) {
      console.error('Ошибка загрузки истории:', error);
      setHistoryError(
        error instanceof Error ? error.message : 'Ошибка загрузки истории'
      );
    } finally {
      setLoadingHistory(false);
    }
  };

  const loadDoctorAppointments = async () => {
    try {
      setLoadingDoctorAppointments(true);
      setDoctorAppointmentsError('');

      const response = await fetch(
        `${API_BASE_URL}/api/journal?master_id=437&branch_id=2&limit=50`
      );

      const result = await response.json();

      if (!response.ok || !result.IsSuccess) {
        throw new Error(result.Error || 'Не удалось загрузить расписание');
      }

      setDoctorAppointments(result.Data || []);
    } catch (error: any) {
      setDoctorAppointmentsError(
        error.message || 'Ошибка загрузки расписания'
      );
    } finally {
      setLoadingDoctorAppointments(false);
    }
  };

  const loadPatient = async () => {
    setLoadingPatient(true);
    setPatientError('');

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/patients?id=169123`
      );

      const result = await response.json();

      if (
        !response.ok ||
        !result.IsSuccess ||
        !Array.isArray(result.Data) ||
        result.Data.length === 0
      ) {
        throw new Error(result.Error || 'Пациент не найден');
      }

      setPatient(result.Data[0]);
    } catch (error) {
      console.error('Ошибка загрузки медицинской карты:', error);

      setPatientError(
        error instanceof Error
          ? error.message
          : 'Не удалось загрузить медицинскую карту'
      );
    } finally {
      setLoadingPatient(false);
    }
  };

  const cancelAppointment = (appointment: MyAppointment) => {
    Alert.alert(
      'Отмена записи',
      `Вы действительно хотите отменить запись №${appointment.id}?`,
      [
        {
          text: 'Нет',
          style: 'cancel',
        },
        {
          text: 'Да, отменить',
          style: 'destructive',
          onPress: async () => {
            try {
              const response = await fetch(
                `${API_BASE_URL}/api/appointments/${appointment.id}?branch_id=${appointment.branch_id}`,
                {
                  method: 'DELETE',
                  headers: {
                    Accept: 'application/json',
                  },
                }
              );

              const result = await response.json();

              if (!response.ok || !result.IsSuccess) {
                throw new Error(result.Error || 'Не удалось отменить запись');
              }

              Alert.alert('Готово', 'Запись успешно отменена.');

              await loadMyAppointments();
            } catch (error) {
              console.error('Ошибка отмены записи:', error);

              Alert.alert(
                'Ошибка',
                error instanceof Error ? error.message : 'Не удалось отменить запись'
              );
            }
          },
        },
      ]
    );
  };


  useEffect(() => {
    loadMyAppointments();
  }, []);


  const openBranches = async () => {
    setScreen('branches');
    setLoadingBranches(true);
    setBranchesError('');

    try {
      const response = await fetch(`${API_BASE_URL}/api/branches`);

      if (!response.ok) {
        throw new Error(`Ошибка сервера: ${response.status}`);
      }

      const result = await response.json();

      if (!result.IsSuccess || !Array.isArray(result.Data)) {
        throw new Error(result.Error || 'Не удалось получить филиалы');
      }

      setBranches(result.Data);
    } catch (error) {
      console.error('Ошибка загрузки филиалов:', error);
      setBranchesError(
        'Не удалось загрузить филиалы. Проверьте подключение к серверу.'
      );
    } finally {
      setLoadingBranches(false);
    }
  };

  const openServices = async (branch: Branch) => {
    setSelectedBranch(branch);
    setSelectedCategory(null);
    setServices([]);
    setCategories([]);
    setServicesError('');
    setLoadingServices(true);
    setScreen('services');

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/bookingservices?branch_id=${branch.id}`
      );

      if (!response.ok) {
        throw new Error(`Ошибка сервера: ${response.status}`);
      }

      const result = await response.json();

      if (!result.IsSuccess || !result.Data) {
        throw new Error(result.Error || 'Не удалось получить услуги');
      }

      setCategories(result.Data.categories || []);
      setServices(result.Data.services || []);
    } catch (error) {
      console.error('Ошибка загрузки услуг:', error);
      setServicesError('Не удалось загрузить услуги. Проверьте подключение.');
    } finally {
      setLoadingServices(false);
    }
  };


  const startEditingAppointment = async (appointment: MyAppointment) => {
    if (!appointment.details || appointment.details.length !== 1) {
      Alert.alert(
        'Перенос недоступен',
        'Пока перенос поддерживается только для записей с одной услугой.'
      );
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/branches`);
      const result = await response.json();

      if (!response.ok || !result.IsSuccess || !Array.isArray(result.Data)) {
        throw new Error(result.Error || 'Не удалось загрузить филиалы');
      }

      const branch = result.Data.find(
        (item: Branch) => item.id === appointment.branch_id
      );

      if (!branch) {
        throw new Error('Филиал записи не найден');
      }

      setEditingAppointmentId(appointment.id);
      setSelectedDoctor(null);
      setSelectedService(null);
      setSelectedDate('');
      setSelectedSlot(null);
      setSelectedTime('');
      setAvailability(null);

      await openServices(branch);
    } catch (error) {
      console.error('Ошибка начала переноса:', error);

      Alert.alert(
        'Ошибка',
        error instanceof Error ? error.message : 'Не удалось открыть перенос записи'
      );
    }
  };


  const openDoctors = async (service: MedicalService) => {
    if (!selectedBranch) return;

    setSelectedService(service);
    setDoctors([]);
    setDoctorsError('');
    setLoadingDoctors(true);
    setScreen('doctors');

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/bookingstaff?branch_id=${selectedBranch.id}&service_ids=${service.id}`
      );

      if (!response.ok) {
        throw new Error(`Ошибка сервера: ${response.status}`);
      }

      const result = await response.json();

      if (!result.IsSuccess || !Array.isArray(result.Data)) {
        throw new Error(result.Error || 'Не удалось получить список врачей');
      }

      setDoctors(result.Data);
    } catch (error) {
      console.error('Ошибка загрузки врачей:', error);
      setDoctorsError(
        'Не удалось загрузить врачей. Проверьте подключение к серверу.'
      );
    } finally {
      setLoadingDoctors(false);
    }
  };

  const loadAvailability = async (
    date?: string,
    doctorOverride?: BookingStaff
  ) => {
    const doctor = doctorOverride || selectedDoctor;

    if (!selectedBranch || !selectedService || !doctor) {
      return;
    }

    setLoadingAvailability(true);
    setAvailabilityError('');

    try {
      let url =
        `${API_BASE_URL}/api/bookingavailability` +
        `?branch_id=${selectedBranch.id}` +
        `&service_ids=${selectedService.id}` +
        `&staff_id=${doctor.id}`;

      if (date) {
        url += `&datetime=${date}`;
      }

      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`Ошибка сервера: ${response.status}`);
      }

      const result = await response.json();

      if (!result.IsSuccess || !result.Data) {
        throw new Error(result.Error || 'Не удалось получить расписание');
      }

      setAvailability(result.Data);

      if (!date) {
        setSelectedDate(result.Data.date);
      } else {
        setSelectedDate(date);
      }
    } catch (error) {
      console.error('Ошибка загрузки расписания:', error);
      setAvailabilityError(
        'Не удалось загрузить расписание. Попробуйте ещё раз.'
      );
    } finally {
      setLoadingAvailability(false);
    }
  };

  const openSchedule = async (doctor: BookingStaff) => {
    setSelectedDoctor(doctor);
    setAvailability(null);
    setSelectedDate('');
    setSelectedSlot(null);
    setSelectedTime('');
    setAvailabilityError('');
    setScreen('schedule');

    await loadAvailability(undefined, doctor);
  };

  const getAvailableStartTimes = () => {
    if (!selectedSlot || !selectedService) {
      return [];
    }

    const durationMinutes = Math.ceil(selectedService.duration / 60);

    if (durationMinutes <= 0) {
      return [];
    }

    const toMinutes = (time: string) => {
      const [hours, minutes] = time.split(':').map(Number);
      return hours * 60 + minutes;
    };

    const from = toMinutes(selectedSlot.from_time);
    const to = toMinutes(selectedSlot.to_time);

    const times: string[] = [];

    for (
      let current = from;
      current + durationMinutes <= to;
      current += durationMinutes
    ) {
      const hours = Math.floor(current / 60);
      const minutes = current % 60;

      times.push(
        `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`
      );
    }

    return times;
  };

  const saveProtocol = () => {
    if (!protocolPatientId.trim()) {
      Alert.alert('Ошибка', 'Укажите ID пациента');
      return;
    }

    if (!protocolConclusion.trim()) {
      Alert.alert('Ошибка', 'Заполните заключение');
      return;
    }

    const newProtocol = {
      id: Date.now(),
      patientId: protocolPatientId,
      date: new Date().toLocaleString('ru-RU'),
      complaints: protocolComplaints,
      conclusion: protocolConclusion,
      recommendations: protocolRecommendations,
    };

    setSavedProtocols(prev => [newProtocol, ...prev]);

    Alert.alert('Успешно', 'Протокол сохранён');

    setProtocolComplaints('');
    setProtocolConclusion('');
    setProtocolRecommendations('');
  };

  
  const saveDemoAppointment = async () => {
    if (
      !selectedBranch ||
      !selectedService ||
      !selectedDoctor ||
      !selectedDate ||
      !selectedTime ||
      !availability
    ) {
      Alert.alert('Ошибка', 'Не все данные записи выбраны.');
      return;
    }

    // Время HH:mm переводим в секунды от начала суток
    const [hours, minutes] = selectedTime.split(':').map(Number);
    const timeFrom = hours * 3600 + minutes * 60;

    // Проверяем, что выбранное время всё ещё находится
    // внутри свободного интервала из MyDoc
    const isTimeAvailable = availability.slots.some(slot => {
      const [fromHours, fromMinutes] = slot.from_time.split(':').map(Number);
      const [toHours, toMinutes] = slot.to_time.split(':').map(Number);

      const slotFrom = fromHours * 3600 + fromMinutes * 60;
      const slotTo = toHours * 3600 + toMinutes * 60;

      return (
        timeFrom >= slotFrom &&
        timeFrom + selectedService.duration <= slotTo
      );
    });

    if (!isTimeAvailable) {
      Alert.alert(
        'Время недоступно',
        'Выбранное время больше не подходит. Обновите расписание и выберите другое.'
      );
      await loadAvailability(selectedDate);
      return;
    }

    setBookingLoading(true);

    try {
      
      const timeFromFormatted =
        `${String(Math.floor(timeFrom / 3600)).padStart(2, '0')}:` +
        `${String(Math.floor((timeFrom % 3600) / 60)).padStart(2, '0')}`;

      const isEditing = editingAppointmentId !== null;

      const requestBody = isEditing
        ? {
            day: selectedDate,
            time_from: timeFromFormatted,
            master_id: selectedDoctor.id,
            service_ids: String(selectedService.id),
          }
        : {
            branch_id: selectedBranch.id,
            cl_id: 169123,
            master_id: selectedDoctor.id,
            service_ids: String(selectedService.id),
            day: selectedDate,
            time_from: timeFromFormatted,
            country_id: 1,
            source: 54,
          };

      const response = await fetch(
        isEditing
          ? `${API_BASE_URL}/api/appointments/${editingAppointmentId}`
          : `${API_BASE_URL}/api/appointments`,
        {
          method: isEditing ? 'PATCH' : 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify(requestBody),
        }
      );


      const result = await response.json();

      if (!response.ok || !result.IsSuccess) {
        throw new Error(result.Error || 'MyDoc не подтвердил запись');
      }

      
      setEditingAppointmentId(null);

      Alert.alert(
        isEditing ? 'Запись перенесена!' : 'Запись создана!',
        `Номер записи: ${result.Data?.id ?? 'сохранена'}\n` +
        (isEditing
          ? 'Новое время приёма сохранено в MyDoc.'
          : 'Запись отправлена в медицинскую систему MyDoc.'),
        [
          {
            text: 'Посмотреть мои записи',
            onPress: async () => {
              await loadMyAppointments();
              setScreen('myAppointments');
            },
          },
        ]
      );

    } catch (error) {
      console.error('Ошибка создания записи:', error);

      Alert.alert(
        'Не удалось создать запись',
        error instanceof Error ? error.message : 'Проверьте подключение к серверу.'
      );
    } finally {
      setBookingLoading(false);
    }
  };


  const logout = () => {
    setPhone('');
    setPassword('');
    setScreen('welcome');
  };

  const LanguageSwitcher = () => (
    <View style={styles.languageSwitcher}>
      <TouchableOpacity
        onPress={() => setLanguage('ru')}
        style={[styles.languageButton, language === 'ru' && styles.languageActive]}
      >
        <Text style={[styles.languageText, language === 'ru' && styles.languageTextActive]}>
          RU
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        onPress={() => setLanguage('kz')}
        style={[styles.languageButton, language === 'kz' && styles.languageActive]}
      >
        <Text style={[styles.languageText, language === 'kz' && styles.languageTextActive]}>
          KZ
        </Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => screen !== 'welcome' && setScreen('welcome')}>
          <Text style={styles.logo}>my<Text style={styles.logoAccent}>Doc</Text></Text>
        </TouchableOpacity>
        <LanguageSwitcher />
      </View>

      {screen === 'welcome' && (
        <ScrollView contentContainerStyle={styles.welcomeContent}>
          <View style={styles.hero}>
            <View style={styles.heroIcon}>
              <Text style={styles.heroIconText}>✚</Text>
            </View>
            <Text style={styles.brandName}>MyDoc</Text>
            <Text style={styles.heroTitle}>{t.welcome}</Text>
            <Text style={styles.heroSubtitle}>{t.subtitle}</Text>
          </View>

          <View style={styles.roleBox}>
            <Text style={styles.sectionTitle}>
              {language === 'ru' ? 'Выберите свою роль' : 'Рөліңізді таңдаңыз'}
            </Text>

            <TouchableOpacity style={styles.primaryButton} onPress={() => chooseRole('patient')}>
              <Text style={styles.primaryButtonIcon}>♡</Text>
              <View style={styles.roleButtonText}>
                <Text style={styles.primaryButtonTitle}>{t.patient}</Text>
                <Text style={styles.primaryButtonSubtitle}>
                  {language === 'ru' ? 'Запись и история лечения' : 'Жазылу және емдеу тарихы'}
                </Text>
              </View>
              <Text style={styles.buttonArrow}>→</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.secondaryButton} onPress={() => chooseRole('doctor')}>
              <Text style={styles.secondaryButtonIcon}>✚</Text>
              <View style={styles.roleButtonText}>
                <Text style={styles.secondaryButtonTitle}>{t.doctor}</Text>
                <Text style={styles.secondaryButtonSubtitle}>
                  {language === 'ru' ? 'Расписание и пациенты' : 'Кесте және пациенттер'}
                </Text>
              </View>
              <Text style={styles.secondaryArrow}>→</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.footerText}>MYDOC • HEALTHCARE PLATFORM</Text>
        </ScrollView>
      )}

      {screen === 'login' && (
        <ScrollView contentContainerStyle={styles.loginContent}>
          <TouchableOpacity style={styles.backButton} onPress={() => setScreen('welcome')}>
            <Text style={styles.backText}>← {t.back}</Text>
          </TouchableOpacity>

          <View style={styles.loginIcon}>
            <Text style={styles.loginIconText}>✚</Text>
          </View>

          <Text style={styles.loginTitle}>{t.login}</Text>
          <Text style={styles.loginSubtitle}>
            {role === 'patient' ? t.rolePatient : t.roleDoctor}
          </Text>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>{t.phone}</Text>
            <TextInput
              style={styles.input}
              placeholder="+7 (___) ___-__-__"
              placeholderTextColor="#9BA3AF"
              keyboardType="phone-pad"
              value={phone}
              onChangeText={setPhone}
            />

            <Text style={styles.inputLabel}>{t.password}</Text>
            <TextInput
              style={styles.input}
              placeholder="••••••••"
              placeholderTextColor="#9BA3AF"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />
          </View>

          <TouchableOpacity style={styles.primaryButton} onPress={login}>
            <Text style={styles.primaryButtonTitle}>{t.signIn}</Text>
            <Text style={styles.buttonArrow}>→</Text>
          </TouchableOpacity>

          <Text style={styles.loginNote}>
            {language === 'ru'
              ? 'Демонстрационный вход. Реальная авторизация будет подключена через API MyDoc.'
              : 'Демонстрациялық кіру. Нақты авторизация MyDoc API арқылы қосылады.'}
          </Text>
        </ScrollView>
      )}


      {screen === 'branches' && (
        <ScrollView contentContainerStyle={styles.dashboardContent}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => setScreen('dashboard')}
          >
            <Text style={styles.backText}>← {t.back}</Text>
          </TouchableOpacity>

          <Text style={styles.loginTitle}>
            {language === 'ru' ? 'Выберите филиал' : 'Филиалды таңдаңыз'}
          </Text>

          <Text style={styles.dashboardSubtitle}>
            {language === 'ru'
              ? 'Доступные медицинские учреждения MyDoc'
              : 'MyDoc қолжетімді медициналық мекемелері'}
          </Text>

          {loadingBranches && (
            <View style={{ padding: 35, alignItems: 'center' }}>
              <Text style={styles.dashboardSubtitle}>
                {language === 'ru' ? 'Загружаем филиалы...' : 'Филиалдар жүктелуде...'}
              </Text>
            </View>
          )}

          {!!branchesError && (
            <View style={styles.appointmentCard}>
              <Text style={styles.appointmentTitle}>{branchesError}</Text>
              <TouchableOpacity style={styles.goldButton} onPress={openBranches}>
                <Text style={styles.goldButtonText}>
                  {language === 'ru' ? 'Повторить' : 'Қайталау'}
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {!loadingBranches && !branchesError && branches.map((branch) => (
            <TouchableOpacity
              key={branch.id}
              style={styles.actionCard}
              onPress={() => openServices(branch)}
            >
              <View style={styles.actionIcon}>
                <Text style={styles.actionIconText}>✚</Text>
              </View>

              <Text style={styles.actionTitle}>{branch.name}</Text>

              <Text style={styles.dashboardSubtitle}>
                {branch.short_name}
              </Text>

              <Text style={styles.actionArrow}>→</Text>
            </TouchableOpacity>
          ))}

          {!loadingBranches && !branchesError && branches.length === 0 && (
            <Text style={styles.dashboardSubtitle}>
              {language === 'ru' ? 'Филиалы не найдены.' : 'Филиалдар табылмады.'}
            </Text>
          )}
        </ScrollView>
      )}


      {screen === 'services' && (
        <ScrollView contentContainerStyle={styles.dashboardContent}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => setScreen('branches')}
          >
            <Text style={styles.backText}>← {t.back}</Text>
          </TouchableOpacity>

          <Text style={styles.loginTitle}>
            {language === 'ru' ? 'Выберите услугу' : 'Қызметті таңдаңыз'}
          </Text>

          <Text style={styles.dashboardSubtitle}>
            {selectedBranch?.name} · {selectedBranch?.short_name}
          </Text>

          {loadingServices && (
            <View style={{ padding: 35, alignItems: 'center' }}>
              <Text style={styles.dashboardSubtitle}>
                {language === 'ru' ? 'Загружаем услуги...' : 'Қызметтер жүктелуде...'}
              </Text>
            </View>
          )}

          {!!servicesError && (
            <View style={styles.appointmentCard}>
              <Text style={styles.appointmentTitle}>{servicesError}</Text>
              <TouchableOpacity
                style={styles.goldButton}
                onPress={() => selectedBranch && openServices(selectedBranch)}
              >
                <Text style={styles.goldButtonText}>
                  {language === 'ru' ? 'Повторить' : 'Қайталау'}
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {!loadingServices && !servicesError && (
            <>
              <Text style={styles.sectionTitle}>
                {language === 'ru' ? 'Категории' : 'Санаттар'}
              </Text>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={{ marginBottom: 22 }}
              >
                <TouchableOpacity
                  onPress={() => setSelectedCategory(null)}
                  style={{
                    backgroundColor: selectedCategory === null ? '#14263D' : '#FFFFFF',
                    paddingHorizontal: 16,
                    paddingVertical: 11,
                    borderRadius: 12,
                    marginRight: 8,
                    borderWidth: 1,
                    borderColor: '#E5E9EF',
                  }}
                >
                  <Text style={{
                    color: selectedCategory === null ? '#FFFFFF' : '#14263D',
                    fontWeight: '700',
                    fontSize: 13,
                  }}>
                    {language === 'ru' ? 'Все' : 'Барлығы'}
                  </Text>
                </TouchableOpacity>

                {categories.map((category) => (
                  <TouchableOpacity
                    key={category.id}
                    onPress={() => setSelectedCategory(category.id)}
                    style={{
                      backgroundColor: selectedCategory === category.id ? '#14263D' : '#FFFFFF',
                      paddingHorizontal: 16,
                      paddingVertical: 11,
                      borderRadius: 12,
                      marginRight: 8,
                      borderWidth: 1,
                      borderColor: '#E5E9EF',
                    }}
                  >
                    <Text style={{
                      color: selectedCategory === category.id ? '#FFFFFF' : '#14263D',
                      fontWeight: '700',
                      fontSize: 13,
                    }}>
                      {category.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <Text style={styles.sectionTitle}>
                {language === 'ru' ? 'Доступные услуги' : 'Қолжетімді қызметтер'}
              </Text>

              {services
                .filter(service =>
                  selectedCategory === null || service.cat_id === selectedCategory
                )
                .map(service => (
                  <TouchableOpacity
                    key={service.id}
                    style={[styles.actionCard, { width: '100%', minHeight: 120 }]}
                    onPress={() => openDoctors(service)}
                  >
                    <Text style={styles.actionTitle}>{service.name}</Text>

                    <Text style={{
                      color: '#B18B4F',
                      fontSize: 16,
                      fontWeight: '800',
                      marginTop: 10,
                    }}>
                      {service.cost.toLocaleString('ru-RU')} ₸
                    </Text>

                    <Text style={styles.dashboardSubtitle}>
                      {service.duration / 60} {language === 'ru' ? 'мин.' : 'мин.'}
                      {'  ·  '}
                      {language === 'ru' ? 'Окон доступно:' : 'Қолжетімді уақыт:'}
                      {' '}
                      {service.slots_count}
                    </Text>

                    <Text style={styles.actionArrow}>→</Text>
                  </TouchableOpacity>
                ))}

              {services.filter(service =>
                selectedCategory === null || service.cat_id === selectedCategory
              ).length === 0 && (
                <Text style={styles.dashboardSubtitle}>
                  {language === 'ru'
                    ? 'В этой категории пока нет услуг.'
                    : 'Бұл санатта әзірге қызметтер жоқ.'}
                </Text>
              )}
            </>
          )}
        </ScrollView>
      )}

      {screen === 'doctors' && (
        <ScrollView contentContainerStyle={styles.dashboardContent}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => setScreen('services')}
          >
            <Text style={styles.backText}>← {t.back}</Text>
          </TouchableOpacity>

          <Text style={styles.loginTitle}>
            {language === 'ru' ? 'Выберите врача' : 'Дәрігерді таңдаңыз'}
          </Text>

          <Text style={styles.dashboardSubtitle}>
            {selectedService?.name}
          </Text>

          {loadingDoctors && (
            <View style={{ padding: 35, alignItems: 'center' }}>
              <Text style={styles.dashboardSubtitle}>
                {language === 'ru'
                  ? 'Загружаем список врачей...'
                  : 'Дәрігерлер тізімі жүктелуде...'}
              </Text>
            </View>
          )}

          {!!doctorsError && (
            <View style={styles.appointmentCard}>
              <Text style={styles.appointmentTitle}>{doctorsError}</Text>

              {selectedService && (
                <TouchableOpacity
                  style={styles.goldButton}
                  onPress={() => openDoctors(selectedService)}
                >
                  <Text style={styles.goldButtonText}>
                    {language === 'ru' ? 'Повторить' : 'Қайталау'}
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          )}

          {!loadingDoctors && !doctorsError && doctors.map((doctor) => (
            <TouchableOpacity
              key={doctor.id}
              style={[styles.actionCard, { width: '100%', minHeight: 125 }]}
              onPress={() => openSchedule(doctor)}
            >
              <View style={styles.actionIcon}>
                <Text style={styles.actionIconText}>✚</Text>
              </View>

              <Text style={styles.actionTitle}>{doctor.fullname}</Text>
              <Text style={styles.dashboardSubtitle}>
                ID врача: {doctor.id}
              </Text>

              <Text style={styles.dashboardSubtitle}>
                {doctor.position}
              </Text>

              <Text style={{
                color: '#B18B4F',
                fontSize: 16,
                fontWeight: '800',
                marginTop: 10,
              }}>
                {doctor.cost.toLocaleString('ru-RU')} ₸
              </Text>

              <Text style={styles.dashboardSubtitle}>
                {doctor.duration / 60} {language === 'ru' ? 'мин.' : 'мин.'}
              </Text>

              <Text style={styles.actionArrow}>→</Text>
            </TouchableOpacity>
          ))}

          {!loadingDoctors && !doctorsError && doctors.length === 0 && (
            <Text style={styles.dashboardSubtitle}>
              {language === 'ru'
                ? 'Для этой услуги пока нет доступных врачей.'
                : 'Бұл қызмет бойынша қолжетімді дәрігерлер жоқ.'}
            </Text>
          )}
        </ScrollView>
      )}

      {screen === 'schedule' && (
        <ScrollView contentContainerStyle={styles.dashboardContent}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => setScreen('doctors')}
          >
            <Text style={styles.backText}>← {t.back}</Text>
          </TouchableOpacity>

          <Text style={styles.loginTitle}>
            {language === 'ru' ? 'Дата и время' : 'Күні мен уақыты'}
          </Text>

          <View style={styles.appointmentCard}>
            <Text style={styles.appointmentLabel}>
              {language === 'ru' ? 'ВЫБРАННЫЙ ВРАЧ' : 'ТАҢДАЛҒАН ДӘРІГЕР'}
            </Text>

            <Text style={styles.appointmentTitle}>
              {selectedDoctor?.fullname}
            </Text>

            <Text style={styles.appointmentDescription}>
              {selectedService?.name}
            </Text>

            <Text style={styles.appointmentDescription}>
              {selectedService?.cost.toLocaleString('ru-RU')} ₸ · {selectedService ? selectedService.duration / 60 : 0} мин.
            </Text>
          </View>

          <Text style={styles.sectionTitle}>
            {language === 'ru' ? 'Доступные даты' : 'Қолжетімді күндер'}
          </Text>

          {loadingAvailability && (
            <View style={{ padding: 25, alignItems: 'center' }}>
              <Text style={styles.dashboardSubtitle}>
                {language === 'ru'
                  ? 'Загружаем расписание...'
                  : 'Кесте жүктелуде...'}
              </Text>
            </View>
          )}

          {!!availabilityError && (
            <View style={styles.appointmentCard}>
              <Text style={styles.appointmentTitle}>{availabilityError}</Text>

              <TouchableOpacity
                style={styles.goldButton}
                onPress={() => loadAvailability(selectedDate || undefined)}
              >
                <Text style={styles.goldButtonText}>
                  {language === 'ru' ? 'Повторить' : 'Қайталау'}
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {!loadingAvailability && !availabilityError && availability && (
            <>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={{ marginBottom: 25 }}
              >
                {availability.available_dates.map((date) => {
                  const [year, month, day] = date.split('-');
                  const formattedDate = `${day}.${month}`;

                  return (
                    <TouchableOpacity
                      key={date}
                      onPress={() => {
                        setSelectedSlot(null);
                        setSelectedTime('');
                        loadAvailability(date);
                      }}
                      style={{
                        backgroundColor:
                          selectedDate === date ? '#14263D' : '#FFFFFF',
                        borderRadius: 14,
                        borderWidth: 1,
                        borderColor:
                          selectedDate === date ? '#14263D' : '#E5E9EF',
                        paddingVertical: 15,
                        paddingHorizontal: 18,
                        marginRight: 9,
                        alignItems: 'center',
                        minWidth: 76,
                      }}
                    >
                      <Text
                        style={{
                          color: selectedDate === date ? '#D9B879' : '#7B8795',
                          fontSize: 11,
                          fontWeight: '700',
                        }}
                      >
                        {language === 'ru' ? 'ДЕКАБРЬ' : 'ЖЕЛТОҚСАН'}
                      </Text>

                      <Text
                        style={{
                          color: selectedDate === date ? '#FFFFFF' : '#14263D',
                          fontSize: 22,
                          fontWeight: '800',
                          marginTop: 5,
                        }}
                      >
                        {day}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>

              <Text style={styles.sectionTitle}>
                {language === 'ru'
                  ? `Свободное время · ${selectedDate.split('-').reverse().join('.')}`
                  : `Бос уақыт · ${selectedDate.split('-').reverse().join('.')}`}
              </Text>

              {loadingAvailability ? null : availability.slots.length > 0 ? (
                availability.slots.map((slot, index) => {
                  const isSelected =
                    selectedSlot?.from === slot.from &&
                    selectedSlot?.to === slot.to;

                  return (
                    <TouchableOpacity
                      key={`${slot.from}-${index}`}
                      onPress={() => {
                        setSelectedSlot(slot);
                        setSelectedTime('');
                      }}
                      style={{
                        backgroundColor: isSelected ? '#14263D' : '#FFFFFF',
                        borderRadius: 15,
                        borderWidth: 1,
                        borderColor: isSelected ? '#14263D' : '#E5E9EF',
                        padding: 18,
                        marginBottom: 12,
                      }}
                    >
                      <Text
                        style={{
                          color: isSelected ? '#FFFFFF' : '#14263D',
                          fontSize: 18,
                          fontWeight: '800',
                        }}
                      >
                        {slot.from_time} — {slot.to_time}
                      </Text>

                      <Text
                        style={{
                          color: isSelected ? '#D9B879' : '#7B8795',
                          fontSize: 12,
                          marginTop: 6,
                        }}
                      >
                        {language === 'ru'
                          ? 'Свободный интервал'
                          : 'Бос уақыт аралығы'}
                      </Text>

                      {isSelected && (
                        <Text style={{
                          color: '#D9B879',
                          fontWeight: '700',
                          marginTop: 8,
                        }}>
                          ✓ {language === 'ru' ? 'Интервал выбран' : 'Аралық таңдалды'}
                        </Text>
                      )}
                    </TouchableOpacity>
                  );
                })
              ) : (
                <Text style={styles.dashboardSubtitle}>
                  {language === 'ru'
                    ? 'На эту дату свободного времени нет. Попробуйте выбрать другой день.'
                    : 'Бұл күні бос уақыт жоқ. Басқа күнді таңдаңыз.'}
                </Text>
              )}

              {selectedSlot && (
                <View style={{ marginTop: 10, marginBottom: 20 }}>
                  <Text style={styles.sectionTitle}>
                    {language === 'ru' ? 'Выберите время начала' : 'Басталу уақытын таңдаңыз'}
                  </Text>

                  <Text style={styles.dashboardSubtitle}>
                    {language === 'ru'
                      ? `Свободный интервал: ${selectedSlot.from_time} — ${selectedSlot.to_time}`
                      : `Бос уақыт: ${selectedSlot.from_time} — ${selectedSlot.to_time}`}
                  </Text>

                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 15 }}>
                    {getAvailableStartTimes().map((time) => {
                      const isSelected = selectedTime === time;

                      return (
                        <TouchableOpacity
                          key={time}
                          onPress={() => setSelectedTime(time)}
                          style={{
                            width: '30%',
                            marginRight: '3%',
                            marginBottom: 12,
                            paddingVertical: 15,
                            borderRadius: 12,
                            alignItems: 'center',
                            backgroundColor: isSelected ? '#14263D' : '#FFFFFF',
                            borderWidth: 1,
                            borderColor: isSelected ? '#14263D' : '#E5E9EF',
                          }}
                        >
                          <Text
                            style={{
                              color: isSelected ? '#FFFFFF' : '#14263D',
                              fontSize: 16,
                              fontWeight: '800',
                            }}
                          >
                            {time}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>

                  {getAvailableStartTimes().length === 0 && (
                    <Text style={styles.dashboardSubtitle}>
                      {language === 'ru'
                        ? 'Для этой услуги нет подходящего времени в выбранном интервале.'
                        : 'Таңдалған аралықта бұл қызметке сәйкес уақыт жоқ.'}
                    </Text>
                  )}

                  {selectedTime !== '' && (
                    <View style={styles.appointmentCard}>
                      <Text style={styles.appointmentLabel}>
                        {language === 'ru' ? 'ВАШ ВЫБОР' : 'СІЗДІҢ ТАҢДАУЫҢЫЗ'}
                      </Text>

                      <Text style={styles.appointmentTitle}>
                        {selectedDate.split('-').reverse().join('.')}
                      </Text>

                      <Text style={styles.appointmentDescription}>
                        {selectedTime} · {selectedService?.name}
                      </Text>

                      <Text style={styles.appointmentDescription}>
                        {language === 'ru'
                          ? 'Время предварительное. Запись ещё не подтверждена.'
                          : 'Уақыт алдын ала таңдалды. Жазылу әлі расталған жоқ.'}
                      </Text>

                      <TouchableOpacity
                        style={styles.goldButton}
                        onPress={() => setScreen('confirm')}
                      >
                        <Text style={styles.goldButtonText}>
                          {language === 'ru' ? 'Продолжить →' : 'Жалғастыру →'}
                        </Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              )}
            </>
          )}
        </ScrollView>
      )}

      {screen === 'confirm' && (
        <ScrollView contentContainerStyle={styles.dashboardContent}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => setScreen('schedule')}
          >
            <Text style={styles.backText}>← {t.back}</Text>
          </TouchableOpacity>

          <Text style={styles.loginTitle}>
            {editingAppointmentId !== null
              ? 'Перенос записи'
              : language === 'ru'
                ? 'Подтверждение записи'
                : 'Жазылуды растау'}
          </Text>

          <Text style={styles.dashboardSubtitle}>
            {language === 'ru'
              ? 'Проверьте информацию перед сохранением.'
              : 'Сақтамас бұрын ақпаратты тексеріңіз.'}
          </Text>

          <View style={styles.appointmentCard}>
            <Text style={styles.appointmentLabel}>
              {language === 'ru' ? 'ИНФОРМАЦИЯ О ПРИЁМЕ' : 'ҚАБЫЛДАУ ТУРАЛЫ АҚПАРАТ'}
            </Text>

            <Text style={styles.appointmentTitle}>
              {selectedService?.name}
            </Text>

            <Text style={styles.appointmentDescription}>
              {language === 'ru' ? 'Филиал:' : 'Филиал:'} {selectedBranch?.name}
            </Text>

            <Text style={styles.appointmentDescription}>
              {language === 'ru' ? 'Врач:' : 'Дәрігер:'} {selectedDoctor?.fullname}
            </Text>

            <Text style={styles.appointmentDescription}>
              {language === 'ru' ? 'Дата:' : 'Күні:'} {selectedDate.split('-').reverse().join('.')}
            </Text>

            <Text style={styles.appointmentDescription}>
              {language === 'ru' ? 'Время:' : 'Уақыты:'} {selectedTime}
            </Text>

            <Text style={styles.appointmentDescription}>
              {language === 'ru' ? 'Стоимость:' : 'Құны:'} {selectedService?.cost.toLocaleString('ru-RU')} ₸
            </Text>
          </View>

          <View style={styles.appointmentCard}>
            <Text style={styles.appointmentLabel}>
              {language === 'ru' ? 'ПОДТВЕРЖДЕНИЕ В MYDOC' : 'MYDOC ЖҮЙЕСІНДЕ РАСТАУ'}
            </Text>

            <Text style={styles.appointmentDescription}>
              {language === 'ru'
                ? 'После подтверждения запись будет отправлена в медицинскую систему MyDoc.'
                : 'Растағаннан кейін жазылу MyDoc медициналық жүйесіне жіберіледі.'}
            </Text>
          </View>

          <TouchableOpacity
            style={[styles.primaryButton, bookingLoading && { opacity: 0.6 }]}
            onPress={saveDemoAppointment}
            disabled={bookingLoading}
          >
            <Text style={styles.primaryButtonTitle}>
              {editingAppointmentId !== null
                ? 'Сохранить изменения'
                : language === 'ru'
                  ? 'Подтвердить запись'
                  : 'Жазылуды растау'}
            </Text>
            <Text style={styles.buttonArrow}>
              {bookingLoading ? '...' : '✓'}
            </Text>
          </TouchableOpacity>
        </ScrollView>
      )}

      {screen === 'myAppointments' && (
        <ScrollView contentContainerStyle={styles.dashboardContent}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => setScreen('dashboard')}
          >
            <Text style={styles.backText}>← {t.back}</Text>
          </TouchableOpacity>

          <Text style={styles.loginTitle}>
            {t.myAppointments}
          </Text>

          <Text style={styles.dashboardSubtitle}>
            {language === 'ru'
              ? 'Ваши сохранённые записи'
              : 'Сақталған жазбаларыңыз'}
          </Text>
          <TouchableOpacity
            style={styles.goldButton}
            onPress={loadMyAppointments}
          >
            <Text style={styles.goldButtonText}>
              {language === 'ru' ? 'Обновить записи ↻' : 'Жазбаларды жаңарту ↻'}
            </Text>
          </TouchableOpacity>

          
          {loadingAppointments ? (
            <Text style={styles.dashboardSubtitle}>
              Загружаем записи из MyDoc...
            </Text>
          ) : myAppointments.length === 0 ? (
            <View style={styles.appointmentCard}>
              <Text style={styles.appointmentTitle}>
                {t.noAppointments}
              </Text>
              <Text style={styles.appointmentDescription}>
                Здесь будут отображаться записи из медицинской системы MyDoc.
              </Text>
            </View>
          ) : (
            myAppointments.map(appointment => {
              const appointmentDate = new Date(appointment.day * 1000);
              const dateText = appointmentDate.toLocaleDateString('ru-RU');

              const hours = Math.floor(appointment.timefrom / 3600);
              const minutes = Math.floor((appointment.timefrom % 3600) / 60);
              const timeText =
                `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;

              return (
                <View key={appointment.id} style={styles.appointmentCard}>
                  <Text style={styles.appointmentLabel}>
                    ЗАПИСЬ ИЗ MYDOC
                  </Text>

                  <Text style={styles.appointmentTitle}>
                    Запись №{appointment.id}
                  </Text>

                  <Text style={styles.appointmentDescription}>
                    Дата: {dateText}
                  </Text>

                  <Text style={styles.appointmentDescription}>
                    Время: {timeText}
                  </Text>

                  <Text style={styles.appointmentDescription}>
                    Врач ID: {appointment.master_id}
                  </Text>

                  <Text style={styles.appointmentDescription}>
                    Услуги: {(appointment.details ?? []).map(item => item.service_id).join(', ')}
                  </Text>

                  <Text style={styles.appointmentDescription}>
                    Статус: {
                      appointment.status === 1 ? 'Ожидает приёма' :
                      appointment.status === 2 ? 'Пациент пришёл' :
                      appointment.status === 3 ? 'Неявка' :
                      appointment.status === 4 ? 'Подтверждена' :
                      appointment.status === 5 ? 'Предоплата' :
                      'Другой статус'
                    }
                  </Text>

                  
                  <Text style={styles.appointmentDescription}>
                    Филиал ID: {appointment.branch_id}
                  </Text>

                  <TouchableOpacity
                    style={styles.goldButton}
                    onPress={() => startEditingAppointment(appointment)}
                  >
                    <Text style={styles.goldButtonText}>
                      Перенести запись →
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={{
                      marginTop: 12,
                      paddingVertical: 12,
                      paddingHorizontal: 15,
                      borderRadius: 11,
                      borderWidth: 1,
                      borderColor: '#E57373',
                      alignSelf: 'flex-start',
                    }}
                    onPress={() => cancelAppointment(appointment)}
                  >
                    <Text style={{
                      color: '#E57373',
                      fontSize: 13,
                      fontWeight: '800',
                    }}>
                      Отменить запись
                    </Text>
                  </TouchableOpacity>
                </View>

              );
            })
          )}


          <TouchableOpacity
            style={styles.goldButton}
            onPress={openBranches}
          >
            <Text style={styles.goldButtonText}>
              {language === 'ru' ? 'Записаться ещё →' : 'Қайта жазылу →'}
            </Text>
          </TouchableOpacity>
        </ScrollView>
      )}

            {screen === 'medicalCard' && (
        <ScrollView contentContainerStyle={styles.dashboardContent}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => setScreen('dashboard')}
          >
            <Text style={styles.backText}>← {t.back}</Text>
          </TouchableOpacity>

          <Text style={styles.loginTitle}>
            {t.medicalCard}
          </Text>

          <Text style={styles.dashboardSubtitle}>
            {language === 'ru'
              ? 'Персональная информация из медицинской системы MyDoc'
              : 'MyDoc медициналық жүйесіндегі жеке ақпарат'}
          </Text>

          {loadingPatient ? (
            <View style={{ padding: 35, alignItems: 'center' }}>
              <Text style={styles.dashboardSubtitle}>
                {language === 'ru'
                  ? 'Загружаем медицинскую карту...'
                  : 'Медициналық карта жүктелуде...'}
              </Text>
            </View>
          ) : patientError ? (
            <View style={styles.appointmentCard}>
              <Text style={styles.appointmentTitle}>
                {language === 'ru'
                  ? 'Не удалось загрузить карту'
                  : 'Картаны жүктеу мүмкін болмады'}
              </Text>

              <Text style={styles.appointmentDescription}>
                {patientError}
              </Text>

              <TouchableOpacity
                style={styles.goldButton}
                onPress={loadPatient}
              >
                <Text style={styles.goldButtonText}>
                  {language === 'ru' ? 'Повторить' : 'Қайталау'}
                </Text>
              </TouchableOpacity>
            </View>
          ) : patient ? (
            <>
              <View style={styles.appointmentCard}>
                <Text style={styles.appointmentLabel}>
                  MYDOC · PATIENT CARD
                </Text>

                <Text style={styles.appointmentTitle}>
                  {patient.fio}
                </Text>

                <Text style={styles.appointmentDescription}>
                  {language === 'ru' ? 'ID пациента:' : 'Пациент ID:'} {patient.id}
                </Text>
              </View>

              <Text style={styles.sectionTitle}>
                {language === 'ru'
                  ? 'Личная информация'
                  : 'Жеке ақпарат'}
              </Text>

              <View style={styles.appointmentCard}>
                <Text style={styles.appointmentLabel}>
                  {language === 'ru' ? 'ДАТА РОЖДЕНИЯ' : 'ТУҒАН КҮНІ'}
                </Text>
                <Text style={styles.appointmentTitle}>
                  {patient.dob || '—'}
                </Text>

                <Text style={styles.appointmentLabel}>
                  {language === 'ru' ? 'ТЕЛЕФОН' : 'ТЕЛЕФОН'}
                </Text>
                <Text style={styles.appointmentDescription}>
                  {patient.phone || '—'}
                </Text>

                <Text style={styles.appointmentLabel}>
                  {language === 'ru' ? 'АДРЕС' : 'МЕКЕНЖАЙ'}
                </Text>
                <Text style={styles.appointmentDescription}>
                  {patient.address || '—'}
                </Text>

                {patient.flat_num ? (
                  <>
                    <Text style={styles.appointmentLabel}>
                      {language === 'ru' ? 'КВАРТИРА' : 'ПӘТЕР'}
                    </Text>
                    <Text style={styles.appointmentDescription}>
                      {patient.flat_num}
                    </Text>
                  </>
                ) : null}
              </View>

              {!!patient.description && (
                <>
                  <Text style={styles.sectionTitle}>
                    {language === 'ru'
                      ? 'Дополнительная информация'
                      : 'Қосымша ақпарат'}
                  </Text>

                  <View style={styles.appointmentCard}>
                    <Text style={styles.appointmentDescription}>
                      {patient.description}
                    </Text>
                  </View>
                </>
              )}

              <TouchableOpacity
                style={styles.goldButton}
                onPress={loadPatient}
              >
                <Text style={styles.goldButtonText}>
                  {language === 'ru'
                    ? 'Обновить данные ↻'
                    : 'Деректерді жаңарту ↻'}
                </Text>
              </TouchableOpacity>
            </>
          ) : null}
        </ScrollView>
      )}

      {screen === 'history' && (
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ paddingBottom: 40 }}
          showsVerticalScrollIndicator={false}
        >
          <TouchableOpacity onPress={() => setScreen('dashboard')}>
            <Text style={{ color: '#D6B36A', fontSize: 17, fontWeight: '600', marginBottom: 20 }}>
              ← {language === 'ru' ? 'Назад' : 'Артқа'}
            </Text>
          </TouchableOpacity>

          <Text style={{ color: '#D6B36A', fontSize: 26, fontWeight: 'bold', marginBottom: 20 }}>
            {language === 'ru' ? 'История посещений' : 'Қабылдау тарихы'}
          </Text>

          {loadingHistory && (
            <Text style={{ color: '#FFFFFF', marginTop: 20 }}>
              {language === 'ru' ? 'Загрузка...' : 'Жүктелуде...'}
            </Text>
          )}

          {!!historyError && (
            <View>
              <Text style={{ color: '#FF7777', marginTop: 15 }}>
                {historyError}
              </Text>
              <TouchableOpacity
                style={styles.goldButton}
                onPress={loadHistory}
              >
                <Text>
                  {language === 'ru' ? 'Повторить' : 'Қайталау'}
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {!loadingHistory && !historyError && history.length === 0 && (
            <Text style={{ color: '#FFFFFF', marginTop: 20 }}>
              {language === 'ru' ? 'Записей пока нет' : 'Әзірге жазбалар жоқ'}
            </Text>
          )}

          {!loadingHistory && !historyError && history.map((item) => {
            const date = new Date(item.day * 1000).toLocaleDateString(
              language === 'ru' ? 'ru-RU' : 'kk-KZ'
            );

            const hours = String(Math.floor(item.timefrom / 3600)).padStart(2, '0');
            const minutes = String(Math.floor((item.timefrom % 3600) / 60)).padStart(2, '0');

            const cancelled = item.rec_status === 0;
            const total = item.details.reduce(
              (sum, detail) => sum + detail.cost * detail.qty,
              0
            );

            return (
              <View key={item.id} style={styles.appointmentCard}>
                <Text style={{ color: '#FFFFFF', fontSize: 17, fontWeight: 'bold' }}>
                  {date}
                </Text>

                <Text style={{ color: '#D6B36A', marginTop: 6 }}>
                  {hours}:{minutes}
                </Text>

                <Text style={{ color: '#FFFFFF', marginTop: 10 }}>
                  {language === 'ru' ? 'Номер записи' : 'Жазба нөмірі'}: {item.id}
                </Text>

                <Text style={{ color: '#FFFFFF', marginTop: 8 }}>
                  {language === 'ru' ? 'Услуги:' : 'Қызметтер:'}
                </Text>

                {item.details.map((detail) => (
                  <Text
                    key={detail.detail_id}
                    style={{ color: '#CCCCCC', marginTop: 4 }}
                  >
                    • {language === 'ru' ? 'Услуга' : 'Қызмет'} #{detail.service_id}
                    {' — '}
                    {detail.cost.toLocaleString('ru-RU')} ₸
                  </Text>
                ))}

                <Text style={{ color: '#FFFFFF', marginTop: 10 }}>
                  {language === 'ru' ? 'Итого' : 'Барлығы'}: {total.toLocaleString('ru-RU')} ₸
                </Text>

                <Text
                  style={{
                    color: cancelled ? '#FF7777' : '#8BD6A1',
                    marginTop: 10,
                    fontWeight: 'bold',
                  }}
                >
                  {cancelled
                    ? (language === 'ru' ? 'Отменена' : 'Бас тартылды')
                    : (language === 'ru' ? 'Активная запись' : 'Белсенді жазба')}
                </Text>
              </View>
            );
          })}

          {!loadingHistory && !historyError && history.length > 0 && (
            <TouchableOpacity
              style={styles.goldButton}
              onPress={loadHistory}
            >
              <Text>
                {language === 'ru' ? 'Обновить историю' : 'Тарихты жаңарту'}
              </Text>
            </TouchableOpacity>
          )}
          </ScrollView>
      )}

      
      {screen === 'doctorSchedule' && (
        <ScrollView contentContainerStyle={styles.dashboardContent}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => setScreen('dashboard')}
          >
            <Text style={styles.backText}>← {t.back}</Text>
          </TouchableOpacity>

          <Text style={styles.loginTitle}>
            Расписание врача
          </Text>

          <Text style={styles.dashboardSubtitle}>
            Ахметов Иванов Дональдович · Врач УЗД
          </Text>

          <TouchableOpacity
            style={styles.goldButton}
            onPress={loadDoctorAppointments}
          >
            <Text style={styles.goldButtonText}>
              Обновить расписание ↻
            </Text>
          </TouchableOpacity>

          {loadingDoctorAppointments ? (
            <Text style={styles.dashboardSubtitle}>
              Загружаем расписание...
            </Text>
          ) : doctorAppointmentsError ? (
            <View style={styles.appointmentCard}>
              <Text style={styles.appointmentDescription}>
                {doctorAppointmentsError}
              </Text>
            </View>
          ) : (
            <>
              <Text style={styles.sectionTitle}>
                Активные записи
              </Text>

              {doctorAppointments
                .filter(item => item.rec_status === 1 && item.branch_id === 2)
                .sort((a, b) => a.day - b.day || a.timefrom - b.timefrom)
                .map(item => {
                  const serviceIds = (item.details ?? [])
                    .map(detail => detail.service_id)
                    .join(', ');

                  const statusText =
                    item.status === 1 ? 'Ожидает приёма' :
                    item.status === 2 ? 'Пациент пришёл' :
                    item.status === 3 ? 'Неявка' :
                    item.status === 4 ? 'Подтверждена' :
                    item.status === 5 ? 'Предоплата' :
                    'Другой статус';

                  return (
                    <View key={item.id} style={styles.appointmentCard}>
                      <Text style={styles.appointmentLabel}>
                        ЗАПИСЬ ИЗ MYDOC
                      </Text>

                      <Text style={styles.appointmentTitle}>
                        Запись №{item.id}
                      </Text>

                      <Text style={styles.appointmentDescription}>
                        Дата: {formatDoctorDate(item.day)}
                      </Text>

                      <Text style={styles.appointmentDescription}>
                        Время: {formatDoctorTime(item.timefrom)} – {formatDoctorTime(item.timeto)}
                      </Text>

                      <Text style={styles.appointmentDescription}>
                        Пациент ID: {item.patient_id}
                      </Text>

                      <Text style={styles.appointmentDescription}>
                        Услуга: {serviceIds || 'Не указана'}
                      </Text>

                      <Text style={styles.appointmentDescription}>
                        Статус: {statusText}
                      </Text>
                    </View>
                  );
                })}

              {doctorAppointments.filter(
                item => item.rec_status === 1 && item.branch_id === 2
              ).length === 0 && (
                <View style={styles.appointmentCard}>
                  <Text style={styles.appointmentTitle}>
                    Записей пока нет
                  </Text>
                  <Text style={styles.appointmentDescription}>
                    Здесь будут отображаться пациенты, записанные на приём.
                  </Text>
                </View>
              )}
            </>
          )}
        </ScrollView>
      )}

      {screen === 'doctorPatients' && (
        <ScrollView contentContainerStyle={styles.dashboardContent}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => setScreen('dashboard')}
          >
            <Text style={styles.backText}>← {t.back}</Text>
          </TouchableOpacity>

          <Text style={styles.loginTitle}>
            Пациенты
          </Text>

          <Text style={styles.dashboardSubtitle}>
            Пациенты, записанные к врачу УЗД
          </Text>

          {loadingDoctorAppointments ? (
            <Text style={styles.dashboardSubtitle}>
              Загружаем список...
            </Text>
          ) : doctorAppointmentsError ? (
            <Text style={styles.appointmentDescription}>
              {doctorAppointmentsError}
            </Text>
          ) : (
            <>
              {Array.from(
                new Set(
                  doctorAppointments
                    .filter(item => item.rec_status === 1 && item.branch_id === 2)
                    .map(item => item.patient_id)
                )
              ).map(patientId => (
                <View key={patientId} style={styles.appointmentCard}>
                  <Text style={styles.appointmentLabel}>
                    ПАЦИЕНТ
                  </Text>

                  <Text style={styles.appointmentTitle}>
                    Пациент №{patientId}
                  </Text>

                  <Text style={styles.appointmentDescription}>
                    Записей к врачу: {
                      doctorAppointments.filter(
                        item =>
                          item.patient_id === patientId &&
                          item.rec_status === 1 &&
                          item.branch_id === 2
                      ).length
                    }
                  </Text>
                  <TouchableOpacity
                    style={styles.goldButton}
                    onPress={() => {
                      setProtocolPatientId(String(patientId));
                      setScreen('doctorProtocol');
                    }}
                  >
                    <Text style={styles.goldButtonText}>
                      Создать протокол →
                    </Text>
                  </TouchableOpacity>
                </View>
              ))}

              {doctorAppointments.filter(
                item => item.rec_status === 1 && item.branch_id === 2
              ).length === 0 && (
                <Text style={styles.dashboardSubtitle}>
                  Пациентов пока нет.
                </Text>
              )}
            </>
          )}
        </ScrollView>
      )}


      {screen === 'doctorProtocol' && (
        <ScrollView contentContainerStyle={styles.dashboardContent}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => setScreen('doctorPatients')}
          >
            <Text style={styles.backText}>← {t.back}</Text>
          </TouchableOpacity>

          <Text style={styles.loginTitle}>
            Протокол приёма
          </Text>

          <Text style={styles.dashboardSubtitle}>
            Врач: Ахметов Иванов Дональдович · УЗД
          </Text>

          <Text style={styles.appointmentDescription}>
            ID пациента
          </Text>

          <TextInput
            style={styles.protocolInputStyle}
            value={protocolPatientId}
            onChangeText={setProtocolPatientId}
            placeholder="Введите ID пациента"
            keyboardType="numeric"
            placeholderTextColor="#999999"
          />

          <Text style={styles.appointmentDescription}>
            Жалобы пациента
          </Text>

          <TextInput
            style={styles.protocolInputStyle}
            value={protocolComplaints}
            onChangeText={setProtocolComplaints}
            placeholder="Опишите жалобы..."
            multiline
          />

          <Text style={styles.appointmentDescription}>
            Заключение врача
          </Text>

          <TextInput
            style={styles.protocolInputStyle}
            value={protocolConclusion}
            onChangeText={setProtocolConclusion}
            placeholder="Введите заключение..."
            multiline
          />

          <Text style={styles.appointmentDescription}>
            Рекомендации
          </Text>

          <TextInput
            style={styles.protocolInputStyle}
            value={protocolRecommendations}
            onChangeText={setProtocolRecommendations}
            placeholder="Введите рекомендации..."
            multiline
          />

          <TouchableOpacity
            style={styles.goldButton}
            onPress={saveProtocol}
          >
            <Text style={styles.goldButtonText}>
              Сохранить протокол
            </Text>
          </TouchableOpacity>

          <Text style={styles.sectionTitle}>
            Сохранённые протоколы
          </Text>

          {savedProtocols.map(protocol => (
            <View key={protocol.id} style={styles.appointmentCard}>
              <Text style={styles.appointmentLabel}>
                ЛОКАЛЬНЫЙ ПРОТОКОЛ
              </Text>

              <Text style={styles.appointmentTitle}>
                Пациент №{protocol.patientId}
              </Text>

              <Text style={styles.appointmentDescription}>
                Дата: {protocol.date}
              </Text>

              <Text style={styles.appointmentDescription}>
                Жалобы: {protocol.complaints || 'Не указаны'}
              </Text>

              <Text style={styles.appointmentDescription}>
                Заключение: {protocol.conclusion}
              </Text>

              <Text style={styles.appointmentDescription}>
                Рекомендации: {protocol.recommendations || 'Не указаны'}
              </Text>
            </View>
          ))}

          <Text style={styles.appointmentDescription}>
            Протоколы сохраняются локально в памяти приложения
            и не являются медицинскими документами MyDoc.
          </Text>
        </ScrollView>
      )}




      {screen === 'dashboard' && (
        <ScrollView contentContainerStyle={styles.dashboardContent}>
          <View style={styles.dashboardHeader}>
            <View>
              <Text style={styles.greeting}>
                {role === 'patient' ? t.helloPatient : t.helloDoctor}
              </Text>
              <Text style={styles.dashboardSubtitle}>
                {role === 'patient' ? t.patientSubtitle : t.doctorSubtitle}
              </Text>
            </View>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{role === 'patient' ? 'P' : 'D'}</Text>
            </View>
          </View>

          {role === 'patient' ? (
            <>
              <View style={styles.appointmentCard}>
                <Text style={styles.appointmentLabel}>{t.upcoming}</Text>
                <Text style={styles.appointmentTitle}>
                  {myAppointments.length > 0
                    ? `${myAppointments.length} ${language === 'ru' ? 'записей в MyDoc' : 'MyDoc жазбасы'}`
                    : t.noAppointments}
                </Text>
                <TouchableOpacity
                  style={styles.goldButton}
                  onPress={openBranches}
                >
                  <Text style={styles.goldButtonText}>{t.appointment} →</Text>
                </TouchableOpacity>
              </View>

              <Text style={styles.sectionTitle}>{t.quickActions}</Text>
              <View style={styles.cardsGrid}>
                <ActionCard
                  icon="▣"
                  title={t.myAppointments}
                  onPress={() => setScreen('myAppointments')}
                />
                <ActionCard
                  icon="◷"
                  title={language === 'ru' ? 'История посещений' : 'Қабылдау тарихы'}
                  onPress={async () => {
                    setScreen('history');
                    await loadHistory();
                  }}
                />
                <ActionCard
                  icon="♡"
                  title={t.medicalCard}
                  onPress={async () => {
                    setScreen('medicalCard');
                    await loadPatient();
                  }}
                />
                <ActionCard icon="⌁" title={t.results} onPress={() => openDemoSection(t.results)} />
                <ActionCard icon="✚" title={t.clinic} onPress={openBranches} />
              </View>
            </>
          ) : (
            <>
              <View style={styles.appointmentCard}>
                <Text style={styles.appointmentLabel}>{t.today}</Text>
                <Text style={styles.appointmentTitle}>
                  {language === 'ru' ? 'Ваш рабочий день' : 'Сіздің жұмыс күніңіз'}
                </Text>
                <Text style={styles.appointmentDescription}>
                  {language === 'ru'
                    ? 'Здесь будет отображаться расписание приёмов.'
                    : 'Мұнда қабылдау кестесі көрсетіледі.'}
                </Text>
                <TouchableOpacity
                  style={styles.goldButton}
                  onPress={() => openDemoSection(t.schedule)}
                >
                  <Text style={styles.goldButtonText}>{t.schedule} →</Text>
                </TouchableOpacity>
              </View>

              <Text style={styles.sectionTitle}>{t.workspace}</Text>
              <View style={styles.cardsGrid}>
                <ActionCard
                  icon="▦"
                  title={t.schedule}
                  onPress={async () => {
                    setScreen('doctorSchedule');
                    await loadDoctorAppointments();
                  }}
                />
                <ActionCard
                  icon="♙"
                  title={t.patients}
                  onPress={async () => {
                    setScreen('doctorPatients');
                    await loadDoctorAppointments();
                  }}
                />
                <ActionCard
                  icon="▤"
                  title={t.protocols}
                  onPress={() => setScreen('doctorProtocol')}
                />
                <ActionCard icon="⌁" title={t.documents} onPress={() => openDemoSection(t.documents)} />
              </View>
            </>
          )}

          <TouchableOpacity style={styles.logoutButton} onPress={logout}>
            <Text style={styles.logoutText}>↪ {t.logout}</Text>
          </TouchableOpacity>

          <Text style={styles.footerText}>MYDOC • HEALTHCARE PLATFORM</Text>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F8FA',
  },
  topBar: {
    height: 64,
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  logo: {
    fontSize: 24,
    fontWeight: '800',
    color: '#14263D',
    letterSpacing: -1,
  },
  logoAccent: {
    color: '#B18B4F',
  },
  languageSwitcher: {
    flexDirection: 'row',
    backgroundColor: '#E9EDF2',
    padding: 3,
    borderRadius: 10,
  },
  languageButton: {
    paddingVertical: 6,
    paddingHorizontal: 11,
    borderRadius: 8,
  },
  languageActive: {
    backgroundColor: '#14263D',
  },
  languageText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#687486',
  },
  languageTextActive: {
    color: '#FFFFFF',
  },
  welcomeContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingBottom: 28,
    justifyContent: 'center',
  },
  hero: {
    alignItems: 'center',
    marginTop: 25,
    marginBottom: 42,
  },
  heroIcon: {
    width: 76,
    height: 76,
    borderRadius: 25,
    backgroundColor: '#14263D',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 17,
    shadowColor: '#14263D',
    shadowOpacity: 0.2,
    shadowRadius: 15,
    elevation: 7,
  },
  heroIconText: {
    color: '#D9B879',
    fontSize: 39,
    fontWeight: '400',
  },
  brandName: {
    color: '#14263D',
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: 3,
    marginBottom: 15,
  },
  heroTitle: {
    color: '#14263D',
    fontSize: 27,
    lineHeight: 34,
    fontWeight: '800',
    textAlign: 'center',
  },
  heroSubtitle: {
    color: '#7B8795',
    fontSize: 14,
    marginTop: 10,
  },
  roleBox: {
    width: '100%',
  },
  sectionTitle: {
    fontSize: 18,
    color: '#14263D',
    fontWeight: '800',
    marginBottom: 16,
  },
  primaryButton: {
    minHeight: 76,
    borderRadius: 17,
    backgroundColor: '#14263D',
    paddingHorizontal: 18,
    marginBottom: 13,
    flexDirection: 'row',
    alignItems: 'center',
  },
  primaryButtonIcon: {
    fontSize: 27,
    color: '#D9B879',
    marginRight: 15,
  },
  roleButtonText: {
    flex: 1,
  },
  primaryButtonTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  primaryButtonSubtitle: {
    color: '#C1CAD4',
    fontSize: 12,
    marginTop: 4,
  },
  buttonArrow: {
    color: '#D9B879',
    fontSize: 24,
    marginLeft: 8,
  },
  secondaryButton: {
    minHeight: 76,
    borderRadius: 17,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E9EF',
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
  },
  secondaryButtonIcon: {
    fontSize: 25,
    color: '#B18B4F',
    marginRight: 15,
  },
  secondaryButtonTitle: {
    color: '#14263D',
    fontSize: 16,
    fontWeight: '700',
  },
  secondaryButtonSubtitle: {
    color: '#7B8795',
    fontSize: 12,
    marginTop: 4,
  },
  secondaryArrow: {
    color: '#B18B4F',
    fontSize: 24,
  },
  footerText: {
    textAlign: 'center',
    color: '#A5ADB8',
    fontSize: 9,
    letterSpacing: 2,
    marginTop: 35,
  },
  loginContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 12,
  },
  backButton: {
    alignSelf: 'flex-start',
    paddingVertical: 12,
  },
  backText: {
    color: '#7B8795',
    fontSize: 15,
    fontWeight: '600',
  },
  loginIcon: {
    width: 62,
    height: 62,
    borderRadius: 20,
    backgroundColor: '#14263D',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 35,
    marginBottom: 22,
  },
  loginIconText: {
    color: '#D9B879',
    fontSize: 32,
  },
  loginTitle: {
    fontSize: 27,
    color: '#14263D',
    fontWeight: '800',
  },
  loginSubtitle: {
    color: '#B18B4F',
    fontSize: 14,
    fontWeight: '700',
    marginTop: 8,
  },
  inputGroup: {
    marginTop: 35,
    marginBottom: 25,
  },
  inputLabel: {
    color: '#435166',
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 9,
    marginTop: 17,
  },
  input: {
    height: 55,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E9EF',
    borderRadius: 13,
    paddingHorizontal: 16,
    color: '#14263D',
    fontSize: 15,
  },
  loginNote: {
    color: '#929BA8',
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
    marginTop: 22,
  },
  dashboardContent: {
    paddingHorizontal: 22,
    paddingTop: 18,
    paddingBottom: 30,
  },
  dashboardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 25,
  },
  greeting: {
    fontSize: 23,
    color: '#14263D',
    fontWeight: '800',
  },
  dashboardSubtitle: {
    color: '#7B8795',
    fontSize: 12,
    marginTop: 7,
    maxWidth: 245,
    lineHeight: 18,
  },
  avatar: {
    width: 47,
    height: 47,
    borderRadius: 16,
    backgroundColor: '#E9E1D2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#14263D',
    fontSize: 18,
    fontWeight: '800',
  },
  appointmentCard: {
    backgroundColor: '#14263D',
    borderRadius: 20,
    padding: 21,
    marginBottom: 30,
  },
  appointmentLabel: {
    color: '#D9B879',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: 12,
  },
  appointmentTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '800',
    lineHeight: 27,
  },
  appointmentDescription: {
    color: '#C1CAD4',
    fontSize: 13,
    lineHeight: 19,
    marginTop: 9,
  },
  goldButton: {
    alignSelf: 'flex-start',
    backgroundColor: '#D9B879',
    borderRadius: 11,
    paddingVertical: 12,
    paddingHorizontal: 15,
    marginTop: 19,
  },
  goldButtonText: {
    color: '#14263D',
    fontSize: 13,
    fontWeight: '800',
  },
  cardsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  actionCard: {
    width: '48%',
    minHeight: 137,
    backgroundColor: '#FFFFFF',
    borderRadius: 17,
    padding: 15,
    marginBottom: 13,
    borderWidth: 1,
    borderColor: '#EDF0F3',
  },
  actionIcon: {
    width: 39,
    height: 39,
    borderRadius: 12,
    backgroundColor: '#F3EFE7',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  actionIconText: {
    color: '#A98243',
    fontSize: 21,
    fontWeight: '700',
  },
  actionTitle: {
    color: '#14263D',
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '700',
    paddingRight: 12,
  },
  actionArrow: {
    color: '#B18B4F',
    fontSize: 17,
    position: 'absolute',
    right: 13,
    top: 15,
  },
  logoutButton: {
    alignItems: 'center',
    padding: 15,
    marginTop: 10,
  },
  logoutText: {
    color: '#7B8795',
    fontSize: 13,
    fontWeight: '600',
  },
  screen: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    padding: 20,
  },

  header: {
    marginBottom: 20,
  },

  screenTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#222222',
    marginTop: 12,
  },

  infoText: {
    fontSize: 15,
    color: '#666666',
    textAlign: 'center',
    marginTop: 20,
  },

  errorText: {
    fontSize: 15,
    color: '#D9534F',
    marginTop: 20,
  },

  appointmentDate: {
    fontSize: 17,
    fontWeight: '700',
    color: '#222222',
    marginBottom: 8,
  },

  appointmentTime: {
    fontSize: 16,
    fontWeight: '600',
    color: '#B18A45',
    marginBottom: 10,
  },

  appointmentText: {
    fontSize: 14,
    color: '#555555',
    marginBottom: 5,
  },
  protocolInputStyle: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5D7B8',
    borderRadius: 12,
    padding: 14,
    fontSize: 15,
    color: '#222222',
    marginBottom: 18,
    minHeight: 50,
    textAlignVertical: 'top',
  },
});
