import Pagination from "./Pagination";

//generate 30 empoloyess in typescript arry with their specific IDs,  names and email  
  const employees= [
    { id: 1, name: "Alice Johnson", email: "alice.johnson@example.com" },
    { id: 2, name: "Bob Smith", email: "bob.smith@example.com" },
    { id: 3, name: "Charlie Davis", email: "charlie.davis@example.com" },
    { id: 4, name: "Diana Evans", email: "diana.evans@example.com" },
    { id: 5, name: "Ethan Brown", email: "ethan.brown@example.com" },
    { id: 6, name: "Fiona Clark", email: "fiona.clark@example.com" },
    { id: 7, name: "George Miller", email: "george.miller@example.com" },
    { id: 8, name: "Hannah Wilson", email: "hannah.wilson@example.com" },
    { id: 9, name: "Ian Lewis", email: "ian.lewis@example.com" },
    { id: 10, name: "Jasmine Walker", email: "jasmine.walker@example.com" },
    { id: 11, name: "Kevin Hall", email: "kevin.hall@example.com" },
    { id: 12, name: "Laura Allen", email: "laura.allen@example.com" },
    { id: 13, name: "Michael Young", email: "michael.young@example.com" },
    { id: 14, name: "Nina King", email: "nina.king@example.com" },
    { id: 15, name: "Oliver Wright", email: "oliver.wright@example.com" },
    { id: 16, name: "Paula Scott", email: "paula.scott@example.com" },
    { id: 17, name: "Quentin Adams", email: "quentin.adams@example.com" },
    { id: 18, name: "Rachel Baker", email: "rachel.baker@example.com" },
    { id: 19, name: "Samuel Harris", email: "samuel.harris@example.com" },
    { id: 20, name: "Tina Perez", email: "tina.perez@example.com" },
    { id: 21, name: "Umar Robinson", email: "umar.robinson@example.com" },
    { id: 22, name: "Vanessa Reed", email: "vanessa.reed@example.com" },
    { id: 23, name: "William Turner", email: "william.turner@example.com" },
    { id: 24, name: "Xena Mitchell", email: "xena.mitchell@example.com" },
    { id: 25, name: "Yusuf Carter", email: "yusuf.carter@example.com" },
    { id: 26, name: "Zara Phillips", email: "zara.phillips@example.com" },
    { id: 27, name: "Abigail Hughes", email: "abigail.hughes@example.com" },
    { id: 28, name: "Brian Ward", email: "brian.ward@example.com" },
    { id: 29, name: "Clara James", email: "clara.james@example.com" },
    { id: 30, name: "David Price", email: "david.price@example.com" },
    { id: 31, name: "Eva Bennett", email: "eva.bennett@example.com" }
  ];
  


export default function Employees(){
    return (
      <>
        <Pagination itemsPerPage={Math.ceil(employees.length / 5)}  items={employees} />
      </>
    );
}