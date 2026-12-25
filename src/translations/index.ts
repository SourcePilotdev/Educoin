// [ru, uz, en, tg] - the tuple type guarantees every key exists in all four languages.
export const langs = ['ru','uz','en','tg'] as const;
export type Lang = typeof langs[number];
type Row = [string,string,string,string];
const d = {
 director:['Директор','Direktor','Director','Директор'], teacher:['Учитель','O‘qituvchi','Teacher','Омӯзгор'],
 student:['Ученик','O‘quvchi','Student','Хонанда'], parent:['Родитель','Ota-ona','Parent','Волидайн'],
 email:['Эл. почта','Elektron pochta','Email','Почтаи электронӣ'], password:['Пароль','Parol','Password','Рамз'],
 login:['Войти','Kirish','Sign in','Даромадан'], logout:['Выйти','Chiqish','Sign out','Баромадан'],
 badLogin:['Неверная почта или пароль','Pochta yoki parol noto‘g‘ri','Wrong email or password','Почта ё рамз нодуруст аст'],
 lang:['Язык','Til','Language','Забон'],
 users:['Пользователи','Foydalanuvchilar','Users','Корбарон'], active:['Активен','Faol','Active','Фаъол'],
 groups:['Группы','Guruhlar','Groups','Гурӯҳҳо'], name:['Название','Nomi','Name','Ном'],
 price:['Цена в XP','XP narxi','XP price','Нарх бо XP'], stock:['Остаток','Qoldiq','Stock','Боқимонда'],
 add:['Добавить','Qo‘shish','Add','Илова кардан'], addProduct:['Новый товар','Yangi mahsulot','New product','Маҳсулоти нав'],
 addGroup:['Новая группа','Yangi guruh','New group','Гурӯҳи нав'], enroll:['Ученик в группу','O‘quvchini guruhga','Student to group','Хонанда ба гурӯҳ'],
 link:['Связать родителя и ребёнка','Ota-ona va farzandni bog‘lash','Link parent and child','Пайвасти волидайн ва фарзанд'],
 orders:['Заказы','Buyurtmalar','Orders','Фармоишҳо'], approve:['Одобрить','Tasdiqlash','Approve','Тасдиқ'],
 reject:['Отклонить','Rad etish','Reject','Рад кардан'], pending:['Ожидает','Kutilmoqda','Pending','Дар интизорӣ'],
 approved:['Одобрен','Tasdiqlangan','Approved','Тасдиқшуда'], rejected:['Отклонён','Rad etilgan','Rejected','Радшуда'],
 present:['Был','Keldi','Present','Ҳозир'], absent:['Не был','Kelmadi','Absent','Ғоиб'],
 late:['Опоздал','Kechikdi','Late','Дер монд'], excused:['Уваж. причина','Sababli','Excused','Бо сабаб'],
 award:['Начислить XP','XP berish','Award XP','Додани XP'], attendance:['Посещаемость','Davomat','Attendance','Ҳозиршавӣ'],
 level:['Уровень','Daraja','Level','Сатҳ'], shop:['Магазин','Do‘kon','Shop','Мағоза'], buy:['Заказать','Buyurtma berish','Order','Фармоиш додан'],
 history:['История XP','XP tarixi','XP history','Таърихи XP'], order:['Покупка','Xarid','Purchase','Харид'],
 empty:['Пока пусто','Hozircha bo‘sh','Nothing here yet','Ҳоло холӣ аст'], confirm:['Вы уверены?','Ishonchingiz komilmi?','Are you sure?','Шумо мутмаинед?'],
 ok:['Готово','Bajarildi','Done','Иҷро шуд'], error:['Ошибка. Повторите попытку','Xato. Qayta urinib ko‘ring','Something went wrong. Try again','Хато. Аз нав кӯшиш кунед'],
 forbidden:['Нет доступа','Ruxsat yo‘q','Not allowed','Иҷозат нест'], duplicate:['Уже выполнено','Allaqachon bajarilgan','Already done','Аллакай иҷро шудааст'],
 no_xp:['Недостаточно XP','XP yetarli emas','Not enough XP','XP кифоя нест'], no_stock:['Нет в наличии','Mahsulot qolmagan','Out of stock','Маҳсулот нест'],
} satisfies Record<string,Row>;
export type Key = keyof typeof d;
export const dict: Record<string,Row> = d;
