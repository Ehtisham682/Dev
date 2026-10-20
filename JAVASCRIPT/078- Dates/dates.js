const time = new Date();

// console.log(time.getTime())
// console.log(Date.now())

// const user1DOB = "28/02/2004"

//Manipulating Dates
// const user1Date = new Date(user1DOB.split('/').reverse().join('/'))
// console.log(user1Date)
// console.log(user1Date.toLocaleDateString())
const user1Date = new Date(2004, 1, 28);
// when date given with "-" it automatically takes the time as UTC
// console.log(user1Date.toLocaleDateString());
// console.log(user1Date.toDateString());
// console.log(user1Date.toISOString());

function getDate(date) {
	const dayMonth = date.toLocaleDateString("en-GB", { dateStyle: "full" })
    console.log(dayMonth.split(",")[0])
    console.log(dayMonth.split(",")[1].split(" ")[2])
}

getDate(time);
