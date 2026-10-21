const form = document.querySelector("form");
const user1Input = document.querySelector(".user1");
const user2Input = document.querySelector(".user2");
const p = document.querySelector("p");
const p2 = document.querySelector(".second-p");

form.addEventListener("submit", (e) => {
	e.preventDefault();
	const user1Age = Date.now() - getDOB(user1Input.value).getTime();
	const user2Age = Date.now() - getDOB(user2Input.value).getTime();
	console.log(user1Age)
	if (user1Age === user2Age) {
		p.innerText = "Both Users are of same age";
	} else if (user1Age > user2Age) {
        p.innerText = "User 1 is older than User 2";
        ageDifference(getDOB(user1Input.value),getDOB(user2Input.value))
	} else {
        p.innerText = "User 2 is older than User 1";
        ageDifference(getDOB(user2Input.value),getDOB(user1Input.value))
    }
});

function getDOB(DOBString) {
	const [dateString, timeString] = DOBString.split(" ");
	const [day, month, year] = dateString.split("/").map((el) => Number(el));
	const [hour, minute] = timeString.split(":").map((el) => Number(el));
	return new Date(year, month - 1, day, hour, minute);
}

function ageDifference(olderDOB,youngerDOB) {

	let years = youngerDOB.getFullYear() - olderDOB.getFullYear()
	let months = youngerDOB.getMonth() - olderDOB.getMonth()
	let days = youngerDOB.getDate() - olderDOB.getDate()
	
	if (days < 0) {
		months--;
		const daysInLastMonth= new Date(youngerDOB.getFullYear(),youngerDOB.getMonth(),0).getDate()
		days += daysInLastMonth
	}
	if (months <0) {
		years--;
		months += 12
	}

	p2.innerText =
        `They are ${years} years, ${months} months, and ${days} days apart.`;

}
