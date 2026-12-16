/* User-facing text. English is the default; Russian is used when the system language is Russian. */
type S = string;

export const en = {
	units: { kg: 'kg', cm: 'cm', g: 'g', kcal: 'kcal', kgPerWeek: 'kg/wk' },
	plural: {
		day: ['day', 'days'],
		file: ['file', 'files'],
		entry: ['entry', 'entries']
	},
	nav: { dashboard: 'Dashboard', settings: 'Settings' },
	appTitle: (goal: S) => `Path to ${goal} kg`,
	common: {
		save: 'Save',
		cancel: 'Cancel',
		date: 'Date',
		weight: 'Weight',
		waistOptional: 'Waist, optional',
		saveFailed: (msg: S) => `Could not save: ${msg}`
	},
	errors: {
		weight: 'Enter a weight between 30 and 300 kg',
		waist: 'Enter a waist between 40 and 200 cm, or leave it empty',
		date: 'Pick a valid date',
		dateNotFuture: 'The date can’t be in the future',
		goalBelowCurrent: 'The goal weight must be below the current weight',
		goalDateFuture: 'Pick a goal date in the future',
		pace: 'Pick a pace between 0.1 and 1.5 kg a week',
		target: 'Enter a positive number'
	},
	progress: {
		asOf: (date: S) => `data up to ${date}`,
		ofTotal: (total: S, pct: S) => `of ${total} kg · ${pct}% of the way`,
		ahead: (kg: S) => `ahead of plan by ${kg} kg`,
		behind: (kg: S) => `behind plan by ${kg} kg`,
		onPlan: 'right on plan',
		plan: 'plan',
		nextMilestone: (kg: S, left: S) => `Next milestone ${kg} kg: ${left} kg to go`,
		forecast: (goal: S, date: S) => `At the current pace you reach ${goal} kg by ${date}`,
		noForecast: 'A few more logged days and a forecast will show up here',
		reached: 'Goal reached. Time to set the next one in Settings'
	},
	streak: {
		title: 'Deficit streak',
		inARow: ['day in a row', 'days in a row'],
		best: 'best streak',
		rule1: 'One slip a week keeps the streak going:',
		rule2: 'that day gets a blue dot and the streak continues.',
		spareReady: 'A spare day is available.',
		spareFrom: (date: S) => `Next spare day from ${date}.`
	},
	weight: {
		title: 'Weight and plan',
		subtitle: 'Below the dashed plan line means you are ahead',
		estimate: 'estimate',
		weighIns: 'weigh-ins',
		planTo: (date: S) => `plan to ${date}`,
		lastWeighIn: (date: S, kg: S) =>
			`Last weigh-in ${date}: ${kg} kg. Since then the line follows your deficit.`,
		noWeighIn: 'No weigh-ins yet: the line starts from your starting weight.',
		log: 'Log weigh-in',
		saved: 'Weigh-in saved'
	},
	calendar: {
		title: 'Deficit by day',
		good: (n: S) => `deficit ${n}+`,
		near: 'close',
		over: 'over',
		none: 'no record',
		monthCount: (good: number, total: number) => `${good} of ${total} days`,
		note1: (n: S) => `Close: deficit under ${n} kcal. Over: ate more than burned.`,
		note2: (n: S) => `Under each month: days with a deficit of ${n}+ kcal.`
	},
	day: {
		eaten: 'Eaten',
		burned: 'Burned',
		estimated: 'estimate: 14-day average',
		deficit: 'Deficit',
		surplus: 'Surplus',
		protein: 'Protein',
		fiber: 'Fibre',
		noFood: 'No food logged this day',
		noData: 'No data for this day',
		ofTarget: (v: S, t: S, unit: S) => `${v} of ${t} ${unit}`,
		hint: 'Point at a day to see its numbers. Click to pin it: protein and fibre switch to that day.',
		pinned: 'Pinned day',
		back: 'Back to today',
		backHint: 'Click the day again or press Esc'
	},
	nutrients: {
		title: 'Protein and fibre',
		window: 'last 4 weeks',
		met: 'target',
		close: 'close, 75%+',
		low: 'low',
		protein: 'Protein',
		fiber: 'Fibre',
		ofTarget: (v: S, t: S, date: S) => `${v} of ${t} g on ${date}`,
		noRecordOn: (date: S) => `no record on ${date}`,
		summary: (ok: number, n: number, avg: S) => `On target ${ok} of ${n} days · average ${avg} g`,
		note: (p: S, f: S) => `Targets: protein ${p} g, fibre ${f} g. You can change them in Settings.`,
		empty: 'No food logged in the last 4 weeks'
	},
	cumulative: {
		title: 'Total deficit',
		fat: (kg: S) => `≈ ${kg} kg of fat`,
		note: 'The deficit adds up even in weeks when the scale stands still.',
		scale: (delta: S, date: S) => `Weigh-ins show ${delta} kg since ${date}.`
	},
	energy: {
		title: 'Eaten and burned',
		period: 'Period',
		periods: { '1w': '1W', '1m': '1M', '3m': '3M', '6m': '6M', '1y': '1Y' },
		average: 'average a day',
		range: (from: S, to: S) => `${from} – ${to}`,
		logged: (n: number, total: number) => `${n} of ${total} days logged`,
		noFood: 'no food logged',
		eaten: 'eaten',
		burned: 'burned',
		estimate: 'burned, 14-day average',
		deficit: 'deficit',
		surplus: 'surplus',
		weekly: 'one point a week',
		weekAverage: 'average a day that week',
		hint: 'Move along the chart to see a day. Click to pin it.',
		empty: 'No days logged in this period'
	},
	deficitLevel: {
		title: 'Deficit level',
		line: 'burned minus eaten',
		target: (n: S) => `green day, ${n}+`,
		greenDays: (green: number, known: number, n: S) => `${green} of ${known} days at ${n}+`
	},
	weeks: {
		title: 'Recent weeks',
		perDay: 'deficit per day'
	},
	empty: {
		title: 'No days logged yet',
		body: (dir: S) =>
			`Food totals go to food/ and Apple Health exports to health/ inside ${dir}. The dashboard fills in as files arrive.`
	},
	settings: {
		title: 'Settings',
		savedIn: (path: S) => `Saved to ${path}`,
		goal: {
			title: 'Goal',
			current: 'Now (estimated)',
			target: 'Goal',
			mode: 'Deadline',
			byDate: 'by date',
			byPace: 'by pace',
			date: 'Date',
			pace: (v: S) => `Pace: ${v} kg a week`,
			zone: { slow: 'gentle pace', green: 'in the green zone', fast: 'faster than advised' },
			deficit: (v: S) => `Needs ≈ ${v} kcal deficit a day`,
			reachBy: (date: S) => `Goal reached by ${date}`,
			zoneNote:
				'Green zone: 0.5–1% of body weight a week. Faster usually costs muscle and is harder to keep up.',
			save: 'Save as new goal',
			saved: 'New goal saved'
		},
		history: {
			title: 'Goal history',
			since: (date: S) => `since ${date}`,
			current: 'current',
			line: (from: S, to: S, date: S) => `${from} → ${to} kg by ${date}`,
			note: 'A new goal moves the plan line from that day on, not backwards.'
		},
		targets: {
			title: 'Daily targets',
			protein: 'Protein',
			proteinHint: '1.6 g per kg of goal weight',
			fiber: 'Fibre',
			fiberHint: '14 g per 1000 kcal eaten',
			greenDay: 'Green day',
			greenDayHint: 'deficit from, kcal',
			recommended: (v: S) => `recommended: ${v}`,
			own: 'own value',
			useRecommended: 'Use the recommended value',
			save: 'Save targets',
			saved: 'Targets saved'
		},
		data: {
			title: 'Data',
			folder: 'Folder',
			food: 'Food',
			health: 'Apple Health',
			weighIns: 'Weigh-ins',
			last: (date: S) => `last ${date}`,
			none: 'no files yet',
			handEdit: 'You can also edit settings.json by hand while the site is closed.'
		},
		language: {
			title: 'Language',
			auto: 'System',
			en: 'English',
			ru: 'Русский',
			save: 'Apply'
		},
		theme: {
			title: 'Theme',
			system: 'System',
			light: 'Light',
			dark: 'Dark',
			save: 'Apply'
		}
	},
	welcome: {
		title: 'First launch',
		intro: (path: S) =>
			`There is no settings.json in ${path} yet. Three questions and the dashboard is ready.`,
		step: (n: number) => `Step ${n} of 3`,
		s1: 'How much do you weigh now?',
		weighDate: 'Weigh-in date',
		noScales: 'No scales? Enter a rough weight: your first weigh-in will correct it.',
		s2: 'What is the goal?',
		targetWeight: 'Goal weight',
		deadline: 'Deadline',
		byWhen: 'By what date',
		pace: 'Pace',
		s3: 'Daily targets',
		next: 'Next',
		back: 'Back',
		finish: 'Done, save',
		finishNote: 'The site creates settings.json in the data folder'
	}
};

export type Messages = typeof en;

export const ru: Messages = {
	units: { kg: 'кг', cm: 'см', g: 'г', kcal: 'ккал', kgPerWeek: 'кг/нед' },
	plural: {
		day: ['день', 'дня', 'дней'],
		file: ['файл', 'файла', 'файлов'],
		entry: ['запись', 'записи', 'записей']
	},
	nav: { dashboard: 'Главная', settings: 'Настройки' },
	appTitle: (goal) => `Путь к ${goal} кг`,
	common: {
		save: 'Сохранить',
		cancel: 'Отмена',
		date: 'Дата',
		weight: 'Вес',
		waistOptional: 'Талия, по желанию',
		saveFailed: (msg) => `Не получилось сохранить: ${msg}`
	},
	errors: {
		weight: 'Введи вес от 30 до 300 кг',
		waist: 'Введи талию от 40 до 200 см или оставь пустой',
		date: 'Выбери правильную дату',
		dateNotFuture: 'Дата не может быть в будущем',
		goalBelowCurrent: 'Целевой вес должен быть меньше текущего',
		goalDateFuture: 'Выбери дату цели в будущем',
		pace: 'Выбери темп от 0,1 до 1,5 кг в неделю',
		target: 'Введи положительное число'
	},
	progress: {
		asOf: (date) => `данные по ${date}`,
		ofTotal: (total, pct) => `из ${total} кг · ${pct}% пути`,
		ahead: (kg) => `опережаешь план на ${kg} кг`,
		behind: (kg) => `отстаёшь от плана на ${kg} кг`,
		onPlan: 'точно по плану',
		plan: 'план',
		nextMilestone: (kg, left) => `Следующая веха ${kg} кг: осталось ${left} кг`,
		forecast: (goal, date) => `При нынешнем темпе ${goal} кг будет к ${date}`,
		noForecast: 'Ещё несколько дней записей, и здесь появится прогноз',
		reached: 'Цель достигнута. Новую можно задать в настройках'
	},
	streak: {
		title: 'Серия дней в дефиците',
		inARow: ['день подряд', 'дня подряд', 'дней подряд'],
		best: 'лучшая серия',
		rule1: 'Один срыв в неделю серию не обнуляет:',
		rule2: 'день отмечается синей точкой, серия идёт дальше.',
		spareReady: 'Запасной день есть.',
		spareFrom: (date) => `Следующий запасной день будет с ${date}.`
	},
	weight: {
		title: 'Вес и план',
		subtitle: 'Линия ниже пунктира плана значит, что идёшь быстрее',
		estimate: 'расчёт',
		weighIns: 'взвешивания',
		planTo: (date) => `план к ${date}`,
		lastWeighIn: (date, kg) =>
			`Последнее взвешивание ${date}: ${kg} кг. Дальше линия идёт по дефициту.`,
		noWeighIn: 'Взвешиваний пока нет: линия начинается со стартового веса.',
		log: 'Записать взвешивание',
		saved: 'Взвешивание сохранено'
	},
	calendar: {
		title: 'Дефицит по дням',
		good: (n) => `дефицит ${n}+`,
		near: 'почти',
		over: 'перебор',
		none: 'нет записи',
		monthCount: (good, total) =>
			`${good} из ${total} ${total % 10 === 1 && total % 100 !== 11 ? 'дня' : 'дней'}`,
		note1: (n) => `Почти: дефицит до ${n} ккал. Перебор: еды больше, чем расход.`,
		note2: (n) => `Под месяцем: сколько дней с дефицитом от ${n} ккал.`
	},
	day: {
		eaten: 'Съедено',
		burned: 'Потрачено',
		estimated: 'оценка: среднее за 14 дней',
		deficit: 'Дефицит',
		surplus: 'Профицит',
		protein: 'Белок',
		fiber: 'Клетчатка',
		noFood: 'За этот день нет записи еды',
		noData: 'За этот день нет данных',
		ofTarget: (v, t, unit) => `${v} из ${t} ${unit}`,
		hint: 'Наведи на день, чтобы увидеть цифры. Нажми, чтобы закрепить: белок и клетчатка покажут этот день.',
		pinned: 'Выбранный день',
		back: 'Вернуться к сегодня',
		backHint: 'Нажми на день ещё раз или Esc'
	},
	nutrients: {
		title: 'Белок и клетчатка',
		window: 'последние 4 недели',
		met: 'норма',
		close: 'почти, от 75%',
		low: 'мало',
		protein: 'Белок',
		fiber: 'Клетчатка',
		ofTarget: (v, t, date) => `${v} из ${t} г за ${date}`,
		noRecordOn: (date) => `нет записи за ${date}`,
		summary: (ok, n, avg) => `В норме ${ok} из ${n} дней · в среднем ${avg} г`,
		note: (p, f) => `Нормы: белок ${p} г, клетчатка ${f} г. Их можно поменять в настройках.`,
		empty: 'За 4 недели нет записей еды'
	},
	cumulative: {
		title: 'Накопленный дефицит',
		fat: (kg) => `≈ ${kg} кг жира`,
		note: 'Дефицит копится, даже когда весы неделю стоят на месте.',
		scale: (delta, date) => `По взвешиваниям ${delta} кг с ${date}.`
	},
	energy: {
		title: 'Съедено и потрачено',
		period: 'Период',
		periods: { '1w': 'Неделя', '1m': 'Месяц', '3m': '3 мес', '6m': '6 мес', '1y': 'Год' },
		average: 'в среднем за день',
		range: (from, to) => `${from} – ${to}`,
		logged: (n, total) =>
			`записи за ${n} из ${total} ${total % 10 === 1 && total % 100 !== 11 ? 'дня' : 'дней'}`,
		noFood: 'еда не записана',
		eaten: 'съедено',
		burned: 'потрачено',
		estimate: 'потрачено, среднее за 14 дней',
		deficit: 'дефицит',
		surplus: 'перебор',
		weekly: 'точка за неделю',
		weekAverage: 'в среднем за день этой недели',
		hint: 'Веди по графику, чтобы увидеть день. Нажми, чтобы закрепить его.',
		empty: 'За этот период записей нет'
	},
	deficitLevel: {
		title: 'Уровень дефицита',
		line: 'потрачено минус съедено',
		target: (n) => `зелёный день, от ${n}`,
		greenDays: (green, known, n) =>
			`от ${n} ккал: ${green} из ${known} ${known % 10 === 1 && known % 100 !== 11 ? 'дня' : 'дней'}`
	},
	weeks: {
		title: 'Последние недели',
		perDay: 'дефицит в день'
	},
	empty: {
		title: 'Записей пока нет',
		body: (dir) =>
			`Итоги еды кладутся в food/, данные Apple Health в health/ внутри ${dir}. Дашборд заполнится, когда появятся файлы.`
	},
	settings: {
		title: 'Настройки',
		savedIn: (path) => `Сохраняются в ${path}`,
		goal: {
			title: 'Цель',
			current: 'Сейчас (по расчёту)',
			target: 'Цель',
			mode: 'Как задать срок',
			byDate: 'к дате',
			byPace: 'по темпу',
			date: 'Дата',
			pace: (v) => `Темп: ${v} кг в неделю`,
			zone: { slow: 'спокойный темп', green: 'в зелёной зоне', fast: 'быстрее рекомендуемого' },
			deficit: (v) => `Нужно ≈ ${v} ккал дефицита в день`,
			reachBy: (date) => `Цель будет к ${date}`,
			zoneNote:
				'Зелёная зона: 0,5–1% веса в неделю. Быстрее чаще уходят мышцы и труднее удержаться.',
			save: 'Сохранить как новую цель',
			saved: 'Новая цель сохранена'
		},
		history: {
			title: 'История целей',
			since: (date) => `с ${date}`,
			current: 'текущая',
			line: (from, to, date) => `${from} → ${to} кг к ${date}`,
			note: 'Новая цель меняет линию плана с этого дня, а не задним числом.'
		},
		targets: {
			title: 'Нормы',
			protein: 'Белок',
			proteinHint: '1,6 г на кг целевого веса',
			fiber: 'Клетчатка',
			fiberHint: '14 г на 1000 ккал еды',
			greenDay: 'Зелёный день',
			greenDayHint: 'дефицит от, ккал',
			recommended: (v) => `рекомендуемое: ${v}`,
			own: 'своё значение',
			useRecommended: 'Брать рекомендуемое значение',
			save: 'Сохранить нормы',
			saved: 'Нормы сохранены'
		},
		data: {
			title: 'Данные',
			folder: 'Папка',
			food: 'Еда',
			health: 'Apple Health',
			weighIns: 'Взвешивания',
			last: (date) => `последний ${date}`,
			none: 'файлов пока нет',
			handEdit: 'Файл settings.json можно править и вручную, пока сайт закрыт.'
		},
		language: {
			title: 'Язык',
			auto: 'Как в системе',
			en: 'English',
			ru: 'Русский',
			save: 'Применить'
		},
		theme: {
			title: 'Тема',
			system: 'Как в системе',
			light: 'Светлая',
			dark: 'Тёмная',
			save: 'Применить'
		}
	},
	welcome: {
		title: 'Первый запуск',
		intro: (path) => `Файла settings.json в ${path} ещё нет. Три вопроса, и дашборд готов.`,
		step: (n) => `Шаг ${n} из 3`,
		s1: 'Сколько ты весишь сейчас?',
		weighDate: 'Дата взвешивания',
		noScales: 'Если весов нет, введи примерный вес: первое взвешивание его поправит.',
		s2: 'Какая цель?',
		targetWeight: 'Целевой вес',
		deadline: 'Срок',
		byWhen: 'К какой дате',
		pace: 'Темп',
		s3: 'Нормы питания',
		next: 'Дальше',
		back: 'Назад',
		finish: 'Готово, сохранить',
		finishNote: 'Сайт создаст settings.json в папке данных'
	}
};
